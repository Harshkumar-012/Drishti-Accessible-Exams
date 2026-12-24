import type { Tables } from "@/integrations/supabase/types";
import { audit, db, must, notify } from "./auth.server";
import { computeTotals, scoreAnswer } from "./scoring";
import { effectiveDeadlineMs } from "./timer";

export type Exam = Tables<"exams">;
export type Attempt = Tables<"exam_attempts">;

/** Extra seconds the server allows after the deadline so a final save in flight is not lost. */
export const GRACE_SECONDS = 15;

export function attemptDeadlineMs(attempt: Attempt, exam: Pick<Exam, "max_pause_minutes">, nowMs: number): number {
  return effectiveDeadlineMs(
    { deadlineMs: new Date(attempt.deadline_at).getTime(), pausedAtMs: attempt.paused_at ? new Date(attempt.paused_at).getTime() : null, pauseUsedSeconds: attempt.pause_used_seconds },
    exam.max_pause_minutes,
    nowMs,
  );
}

export async function canStudentAccess(exam: Exam, studentId: string): Promise<boolean> {
  if (exam.status === "draft") return false;
  if (exam.assign_all) return true;
  const { data } = await db.from("exam_assignments").select("exam_id").eq("exam_id", exam.id).eq("student_id", studentId).maybeSingle();
  return !!data;
}

/** Marks every answer of an attempt and stores the totals. Safe to run again after a teacher review. */
export async function gradeAttempt(attemptId: string): Promise<Attempt> {
  const attempt = must(await db.from("exam_attempts").select("*").eq("id", attemptId).maybeSingle(), "Attempt not found");
  const exam = must(await db.from("exams").select("*").eq("id", attempt.exam_id).maybeSingle(), "Exam not found");
  const questions = must(await db.from("questions").select("id, type, marks").eq("exam_id", exam.id), "Could not load questions");
  const keys = must(await db.from("question_keys").select("question_id, correct_answer").in("question_id", questions.map((q) => q.id).concat(["00000000-0000-0000-0000-000000000000"])), "Could not load answer keys");
  const answers = must(await db.from("answers").select("*").eq("attempt_id", attemptId), "Could not load answers");
  const keyMap = new Map(keys.map((k) => [k.question_id, k.correct_answer]));
  const answerMap = new Map(answers.map((a) => [a.question_id, a]));

  const items: { marks: number; awarded: number | null }[] = [];
  for (const q of questions) {
    const a = answerMap.get(q.id);
    const text = a?.answer_text ?? "";
    if (q.type === "descriptive") {
      const awarded = !text.trim() ? 0 : a?.reviewed ? (a.awarded_marks ?? 0) : null;
      items.push({ marks: q.marks, awarded });
      if (a && !text.trim() && !a.reviewed) await db.from("answers").update({ awarded_marks: 0, reviewed: true }).eq("id", a.id);
      continue;
    }
    const scored = scoreAnswer({ type: q.type, marks: q.marks, correct: keyMap.get(q.id) ?? "" }, text, exam.negative_marks);
    items.push({ marks: q.marks, awarded: scored.awarded });
    if (a) await db.from("answers").update({ is_correct: scored.isCorrect, awarded_marks: scored.awarded, reviewed: true }).eq("id", a.id);
  }
  const totals = computeTotals(items);
  return must(
    await db
      .from("exam_attempts")
      .update({ score: totals.score, max_score: totals.max, percentage: totals.percentage, needs_review: totals.pending, status: totals.pending ? "submitted" : "graded" })
      .eq("id", attemptId)
      .select("*")
      .single(),
    "Could not store the result",
  );
}

/**
 * Closes an open attempt exactly once: the status change only succeeds while the attempt is
 * still in progress, so a second submission (double click, retry, timer plus button) is a no-op.
 */
export async function finalizeAttempt(attemptId: string, auto: boolean): Promise<{ attempt: Attempt; alreadySubmitted: boolean }> {
  const { data: closed, error } = await db
    .from("exam_attempts")
    .update({ status: "submitted", submitted_at: new Date().toISOString(), paused_at: null })
    .eq("id", attemptId)
    .eq("status", "in_progress")
    .select("*")
    .maybeSingle();
  if (error) throw new Error("Could not submit the exam. Please try again.");
  if (!closed) {
    const existing = must(await db.from("exam_attempts").select("*").eq("id", attemptId).maybeSingle(), "Attempt not found");
    return { attempt: existing, alreadySubmitted: true };
  }
  const attempt = await gradeAttempt(attemptId);
  const { data: exam } = await db.from("exams").select("title, teacher_id, mode").eq("id", attempt.exam_id).maybeSingle();
  await audit(auto ? null : attempt.student_id, auto ? "attempt.auto_submitted" : "attempt.submitted", "attempt", attemptId, { exam: exam?.title ?? "" });
  await notify(attempt.student_id, auto ? "Exam submitted automatically" : "Exam submitted", `${exam?.title ?? "Your exam"} was submitted${auto ? " when the time ran out" : ""}. All saved answers were recorded.`);
  if (exam && attempt.needs_review && exam.mode === "exam") await notify(exam.teacher_id, "Answers waiting for review", `A descriptive answer in ${exam.title} needs your review.`);
  return { attempt, alreadySubmitted: false };
}

/** Submits attempts whose time ran out while the student was away. Called before lists are read. */
export async function finalizeExpired(filter: { studentId?: string; examId?: string }): Promise<void> {
  let query = db.from("exam_attempts").select("*").eq("status", "in_progress");
  if (filter.studentId) query = query.eq("student_id", filter.studentId);
  if (filter.examId) query = query.eq("exam_id", filter.examId);
  const { data: open } = await query;
  if (!open?.length) return;
  const { data: exams } = await db.from("exams").select("id, max_pause_minutes").in("id", [...new Set(open.map((a) => a.exam_id))]);
  const now = Date.now();
  for (const a of open) {
    const exam = exams?.find((e) => e.id === a.exam_id);
    if (!exam) continue;
    if (attemptDeadlineMs(a, exam, now) + GRACE_SECONDS * 1000 < now) await finalizeAttempt(a.id, true);
  }
}

/** A student may see marks when the exam is practice, shows results instantly, or the teacher published them. */
export function resultVisible(exam: Pick<Exam, "mode" | "show_result_instantly" | "results_published">): boolean {
  return exam.mode === "practice" || exam.show_result_instantly || exam.results_published;
}
