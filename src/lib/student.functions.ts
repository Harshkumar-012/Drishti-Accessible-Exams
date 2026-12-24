import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiJson, aiText } from "./ai.server";
import { studentAnalytics } from "./analytics.server";
import { audit, db, must, requireRole } from "./auth.server";
import { attemptDeadlineMs, canStudentAccess, finalizeAttempt, finalizeExpired, GRACE_SECONDS, resultVisible } from "./exam.server";
import { allowedSeconds, effectivePauseSeconds } from "./timer";
import type { QuestionOption } from "./types";

const idInput = (d: unknown) => z.object({ id: z.string().uuid() }).parse(d);
const optionsSchema = z.array(z.object({ key: z.string(), text: z.string() }));
const parseOptions = (v: unknown): QuestionOption[] => {
  const r = optionsSchema.safeParse(v);
  return r.success ? r.data : [];
};

export type ExamState = "available" | "upcoming" | "closed" | "in_progress" | "completed";

export const getStudentHome = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireRole(context, ["student"]);
    await finalizeExpired({ studentId: context.userId });
    const [examsRes, assignedRes, attemptsRes] = await Promise.all([
      db.from("exams").select("*").neq("status", "draft").order("created_at", { ascending: false }).limit(200),
      db.from("exam_assignments").select("exam_id").eq("student_id", context.userId),
      db.from("exam_attempts").select("id, exam_id, status, percentage, score, max_score, submitted_at, started_at").eq("student_id", context.userId).order("started_at", { ascending: false }).limit(500),
    ]);
    const assigned = new Set((assignedRes.data ?? []).map((a) => a.exam_id));
    const exams = must(examsRes, "Could not load exams").filter((e) => e.assign_all || assigned.has(e.id));
    const attempts = attemptsRes.data ?? [];
    const ids = exams.map((e) => e.id);
    const { data: qs } = ids.length ? await db.from("questions").select("exam_id, marks").in("exam_id", ids).limit(5000) : { data: [] };
    const teacherIds = [...new Set(exams.map((e) => e.teacher_id))];
    const { data: teachers } = teacherIds.length ? await db.from("profiles").select("id, full_name").in("id", teacherIds) : { data: [] };
    const now = Date.now();

    const cards = exams.map((e) => {
      const mine = attempts.filter((a) => a.exam_id === e.id);
      const open = mine.find((a) => a.status === "in_progress");
      const done = mine.find((a) => a.status !== "in_progress");
      const questions = (qs ?? []).filter((q) => q.exam_id === e.id);
      let state: ExamState;
      if (open) state = "in_progress";
      else if (done && e.mode === "exam") state = "completed";
      else if (e.status === "closed" || (e.ends_at && new Date(e.ends_at).getTime() < now)) state = "closed";
      else if (e.starts_at && new Date(e.starts_at).getTime() > now) state = "upcoming";
      else state = "available";
      const visible = resultVisible(e);
      return {
        id: e.id, title: e.title, subject: e.subject, description: e.description, mode: e.mode, durationMinutes: e.duration_minutes, negativeMarks: e.negative_marks,
        startsAt: e.starts_at, endsAt: e.ends_at, questionCount: questions.length, totalMarks: questions.reduce((s, q) => s + q.marks, 0),
        teacher: teachers?.find((t) => t.id === e.teacher_id)?.full_name ?? "Teacher", state,
        openAttemptId: open?.id ?? null, lastAttemptId: done?.id ?? null, lastPercentage: done && visible ? done.percentage : null, attempts: mine.filter((a) => a.status !== "in_progress").length,
      };
    });
    const analytics = await studentAnalytics(context.userId, { studentView: true });
    return { exams: cards, analytics };
  });

export const getExamIntro = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await requireRole(context, ["student"]);
    const exam = must(await db.from("exams").select("*").eq("id", data.id).maybeSingle(), "Exam not found");
    if (!(await canStudentAccess(exam, context.userId))) throw new Error("This exam is not assigned to you.");
    await finalizeExpired({ studentId: context.userId, examId: exam.id });
    const { data: qs } = await db.from("questions").select("type, marks").eq("exam_id", exam.id);
    const { data: mine } = await db.from("exam_attempts").select("id, status").eq("exam_id", exam.id).eq("student_id", context.userId).order("started_at", { ascending: false });
    const { data: profile } = await db.from("profiles").select("extra_time_percent").eq("id", context.userId).maybeSingle();
    const { data: teacher } = await db.from("profiles").select("full_name").eq("id", exam.teacher_id).maybeSingle();
    const now = Date.now();
    const open = mine?.find((a) => a.status === "in_progress");
    const done = mine?.find((a) => a.status !== "in_progress");
    let state: ExamState;
    if (open) state = "in_progress";
    else if (done && exam.mode === "exam") state = "completed";
    else if (exam.status === "closed" || (exam.ends_at && new Date(exam.ends_at).getTime() < now)) state = "closed";
    else if (exam.starts_at && new Date(exam.starts_at).getTime() > now) state = "upcoming";
    else state = "available";
    const counts: Record<string, number> = {};
    for (const q of qs ?? []) counts[q.type] = (counts[q.type] ?? 0) + 1;
    const extra = profile?.extra_time_percent ?? 0;
    return {
      id: exam.id, title: exam.title, subject: exam.subject, description: exam.description, instructions: exam.instructions, mode: exam.mode,
      durationMinutes: exam.duration_minutes, allowedMinutes: Math.round(allowedSeconds(exam.duration_minutes, extra) / 60), extraTimePercent: extra,
      negativeMarks: exam.negative_marks, allowPause: exam.allow_pause, maxPauseMinutes: exam.max_pause_minutes, showResultInstantly: resultVisible(exam),
      startsAt: exam.starts_at, endsAt: exam.ends_at, questionCount: qs?.length ?? 0, totalMarks: (qs ?? []).reduce((s, q) => s + q.marks, 0), typeCounts: counts,
      teacher: teacher?.full_name ?? "Teacher", state, openAttemptId: open?.id ?? null, lastAttemptId: done?.id ?? null,
    };
  });

export const startAttempt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await requireRole(context, ["student"]);
    const exam = must(await db.from("exams").select("*").eq("id", data.id).maybeSingle(), "Exam not found");
    if (!(await canStudentAccess(exam, context.userId))) throw new Error("This exam is not assigned to you.");
    await finalizeExpired({ studentId: context.userId, examId: exam.id });
    const { data: mine } = await db.from("exam_attempts").select("id, status").eq("exam_id", exam.id).eq("student_id", context.userId);
    const open = mine?.find((a) => a.status === "in_progress");
    if (open) return { attemptId: open.id, resumed: true };
    const now = Date.now();
    if (exam.status !== "published") throw new Error("This exam is closed.");
    if (exam.starts_at && new Date(exam.starts_at).getTime() > now) throw new Error("This exam has not opened yet.");
    if (exam.ends_at && new Date(exam.ends_at).getTime() < now) throw new Error("This exam is closed.");
    if (exam.mode === "exam" && mine?.length) throw new Error("You have already submitted this exam.");
    const { count } = await db.from("questions").select("id", { count: "exact", head: true }).eq("exam_id", exam.id);
    if (!count) throw new Error("This exam has no questions yet.");
    const { data: profile } = await db.from("profiles").select("extra_time_percent").eq("id", context.userId).maybeSingle();
    // The deadline is fixed on the server at the moment the exam starts.
    const deadline = new Date(now + allowedSeconds(exam.duration_minutes, profile?.extra_time_percent ?? 0) * 1000).toISOString();
    const { data: created, error } = await db.from("exam_attempts").insert({ exam_id: exam.id, student_id: context.userId, deadline_at: deadline }).select("id").single();
    if (error || !created) {
      const { data: again } = await db.from("exam_attempts").select("id").eq("exam_id", exam.id).eq("student_id", context.userId).eq("status", "in_progress").maybeSingle();
      if (again) return { attemptId: again.id, resumed: true };
      throw new Error("Could not start the exam. Please try again.");
    }
    await audit(context.userId, "attempt.started", "attempt", created.id, { exam: exam.title });
    return { attemptId: created.id, resumed: false };
  });

async function loadOwnAttempt(attemptId: string, userId: string) {
  const attempt = must(await db.from("exam_attempts").select("*").eq("id", attemptId).maybeSingle(), "Attempt not found");
  if (attempt.student_id !== userId) throw new Error("This attempt belongs to another student.");
  const exam = must(await db.from("exams").select("*").eq("id", attempt.exam_id).maybeSingle(), "Exam not found");
  return { attempt, exam };
}

export const getAttemptSession = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await requireRole(context, ["student"]);
    let { attempt, exam } = await loadOwnAttempt(data.id, context.userId);
    const now = Date.now();
    if (attempt.status === "in_progress" && attemptDeadlineMs(attempt, exam, now) + GRACE_SECONDS * 1000 < now) attempt = (await finalizeAttempt(attempt.id, true)).attempt;
    if (attempt.status !== "in_progress") return { open: false as const, attemptId: attempt.id };
    const questions = must(await db.from("questions").select("id, position, type, text, options, marks, topic").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions");
    const { data: answers } = await db.from("answers").select("question_id, answer_text, bookmarked").eq("attempt_id", attempt.id);
    return {
      open: true as const,
      attemptId: attempt.id,
      exam: { id: exam.id, title: exam.title, subject: exam.subject, mode: exam.mode, negativeMarks: exam.negative_marks, allowPause: exam.allow_pause, maxPauseMinutes: exam.max_pause_minutes, durationMinutes: exam.duration_minutes },
      questions: questions.map((q) => ({ id: q.id, type: q.type, text: q.text, options: parseOptions(q.options), marks: q.marks, topic: q.topic })),
      answers: (answers ?? []).map((a) => ({ questionId: a.question_id, text: a.answer_text, bookmarked: a.bookmarked })),
      currentPosition: attempt.current_position,
      deadlineMs: attemptDeadlineMs(attempt, exam, now),
      paused: !!attempt.paused_at,
      pauseRemainingSeconds: Math.max(0, exam.max_pause_minutes * 60 - attempt.pause_used_seconds - effectivePauseSeconds(attempt.paused_at ? new Date(attempt.paused_at).getTime() : null, now, exam.max_pause_minutes, attempt.pause_used_seconds)),
      serverNowMs: now,
    };
  });

export const saveAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ attemptId: z.string().uuid(), questionId: z.string().uuid(), text: z.string().max(6000), bookmarked: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { attempt, exam } = await loadOwnAttempt(data.attemptId, context.userId);
    const now = Date.now();
    if (attempt.status !== "in_progress") return { saved: false as const, reason: "submitted" as const };
    if (attempt.paused_at) return { saved: false as const, reason: "paused" as const };
    if (attemptDeadlineMs(attempt, exam, now) + GRACE_SECONDS * 1000 < now) return { saved: false as const, reason: "time_up" as const };
    const { data: q } = await db.from("questions").select("id").eq("id", data.questionId).eq("exam_id", exam.id).maybeSingle();
    if (!q) throw new Error("That question is not part of this exam.");
    const { error } = await db.from("answers").upsert({ attempt_id: attempt.id, question_id: data.questionId, answer_text: data.text, bookmarked: data.bookmarked, updated_at: new Date(now).toISOString() }, { onConflict: "attempt_id,question_id" });
    if (error) throw new Error("Your answer could not be saved. Please try again.");
    return { saved: true as const, savedAtMs: now };
  });

export const syncAttempt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ attemptId: z.string().uuid(), position: z.number().int().min(0).max(1000) }).parse(d))
  .handler(async ({ data, context }) => {
    let { attempt, exam } = await loadOwnAttempt(data.attemptId, context.userId);
    const now = Date.now();
    if (attempt.status === "in_progress" && attemptDeadlineMs(attempt, exam, now) + GRACE_SECONDS * 1000 < now) attempt = (await finalizeAttempt(attempt.id, true)).attempt;
    if (attempt.status !== "in_progress") return { open: false as const };
    await db.from("exam_attempts").update({ current_position: data.position, last_seen_at: new Date(now).toISOString() }).eq("id", attempt.id).eq("status", "in_progress");
    return { open: true as const, deadlineMs: attemptDeadlineMs(attempt, exam, now), serverNowMs: now, paused: !!attempt.paused_at, extensionMinutes: attempt.extension_minutes };
  });

export const setAttemptPaused = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ attemptId: z.string().uuid(), paused: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    const { attempt, exam } = await loadOwnAttempt(data.attemptId, context.userId);
    if (attempt.status !== "in_progress") throw new Error("This exam has already been submitted.");
    if (!exam.allow_pause) throw new Error("Pausing is not allowed in this exam.");
    const now = Date.now();
    if (data.paused) {
      if (attempt.paused_at) return { paused: true, deadlineMs: attemptDeadlineMs(attempt, exam, now), serverNowMs: now };
      if (exam.max_pause_minutes * 60 - attempt.pause_used_seconds <= 0) throw new Error("You have used all of your pause time.");
      const updated = must(await db.from("exam_attempts").update({ paused_at: new Date(now).toISOString() }).eq("id", attempt.id).eq("status", "in_progress").select("*").single(), "Could not pause");
      await audit(context.userId, "attempt.paused", "attempt", attempt.id);
      return { paused: true, deadlineMs: attemptDeadlineMs(updated, exam, now), serverNowMs: now };
    }
    if (!attempt.paused_at) return { paused: false, deadlineMs: attemptDeadlineMs(attempt, exam, now), serverNowMs: now };
    const used = effectivePauseSeconds(new Date(attempt.paused_at).getTime(), now, exam.max_pause_minutes, attempt.pause_used_seconds);
    const updated = must(
      await db.from("exam_attempts").update({ paused_at: null, pause_used_seconds: attempt.pause_used_seconds + used, deadline_at: new Date(new Date(attempt.deadline_at).getTime() + used * 1000).toISOString() }).eq("id", attempt.id).eq("status", "in_progress").select("*").single(),
      "Could not resume",
    );
    await audit(context.userId, "attempt.resumed", "attempt", attempt.id, { paused_seconds: used });
    return { paused: false, deadlineMs: attemptDeadlineMs(updated, exam, now), serverNowMs: now };
  });

export const submitAttempt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ attemptId: z.string().uuid(), auto: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await loadOwnAttempt(data.attemptId, context.userId);
    const { alreadySubmitted } = await finalizeAttempt(data.attemptId, data.auto);
    return { attemptId: data.attemptId, alreadySubmitted };
  });

export const getResult = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await requireRole(context, ["student"]);
    const { attempt, exam } = await loadOwnAttempt(data.id, context.userId);
    if (attempt.status === "in_progress") return { ready: false as const, attemptId: attempt.id };
    const visible = resultVisible(exam);
    const questions = must(await db.from("questions").select("id, position, type, text, options, marks, topic").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions");
    const { data: answers } = await db.from("answers").select("*").eq("attempt_id", attempt.id);
    const { data: keys } = visible ? await db.from("question_keys").select("*").in("question_id", questions.map((q) => q.id)) : { data: [] };
    const answered = (answers ?? []).filter((a) => a.answer_text.trim()).length;
    return {
      ready: true as const,
      attemptId: attempt.id,
      exam: { id: exam.id, title: exam.title, subject: exam.subject, mode: exam.mode, negativeMarks: exam.negative_marks },
      status: attempt.status, submittedAt: attempt.submitted_at, startedAt: attempt.started_at, answered, total: questions.length, visible,
      score: visible ? attempt.score : null, maxScore: attempt.max_score, percentage: visible ? attempt.percentage : null, needsReview: attempt.needs_review,
      items: questions.map((q) => {
        const a = answers?.find((x) => x.question_id === q.id);
        const k = keys?.find((x) => x.question_id === q.id);
        return {
          id: q.id, type: q.type, text: q.text, options: parseOptions(q.options), marks: q.marks, topic: q.topic, answer: a?.answer_text ?? "",
          isCorrect: visible ? (a?.is_correct ?? null) : null, awarded: visible ? (a?.awarded_marks ?? (a ? null : 0)) : null,
          correct: visible ? (k?.correct_answer ?? "") : "", explanation: visible ? (k?.explanation ?? "") : "", teacherFeedback: visible ? (a?.teacher_feedback ?? "") : "", reviewed: a?.reviewed ?? true,
        };
      }),
    };
  });

export const getHistory = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireRole(context, ["student"]);
    await finalizeExpired({ studentId: context.userId });
    const attempts = must(await db.from("exam_attempts").select("id, exam_id, status, score, max_score, percentage, started_at, submitted_at, needs_review").eq("student_id", context.userId).neq("status", "in_progress").order("submitted_at", { ascending: false }).limit(300), "Could not load history");
    const ids = [...new Set(attempts.map((a) => a.exam_id))];
    const { data: exams } = ids.length ? await db.from("exams").select("id, title, subject, mode, show_result_instantly, results_published").in("id", ids) : { data: [] };
    const analytics = await studentAnalytics(context.userId, { studentView: true });
    return {
      attempts: attempts.map((a) => {
        const e = exams?.find((x) => x.id === a.exam_id);
        const visible = e ? resultVisible(e) : false;
        return { id: a.id, title: e?.title ?? "Exam", subject: e?.subject ?? "General", mode: e?.mode ?? "exam", submittedAt: a.submitted_at, status: a.status, visible, needsReview: a.needs_review, score: visible ? a.score : null, maxScore: a.max_score, percentage: visible ? a.percentage : null };
      }),
      analytics,
    };
  });

export const explainQuestion = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ attemptId: z.string().uuid(), questionId: z.string().uuid(), answer: z.string().max(2000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { exam } = await loadOwnAttempt(data.attemptId, context.userId);
    // Explanations exist for practice only. A real exam never reaches the AI, whatever the client sends.
    if (exam.mode !== "practice") throw new Error("Explanations are only available in practice sets, not during exams.");
    const q = must(await db.from("questions").select("id, type, text, options").eq("id", data.questionId).eq("exam_id", exam.id).maybeSingle(), "Question not found");
    const { data: key } = await db.from("question_keys").select("correct_answer, explanation").eq("question_id", q.id).maybeSingle();
    const options = parseOptions(q.options).map((o) => `${o.key}. ${o.text}`).join("; ");
    const text = await aiText(
      "You are a patient tutor for a blind student practising for exams. Reply in three to five short spoken sentences, plain text only, no symbols, lists or markdown. " +
        "Explain the idea behind the question, say what the correct answer is and why, and if the student's answer was wrong, gently explain the mistake.",
      `Question: ${q.text}\n${options ? `Options: ${options}\n` : ""}Correct answer: ${key?.correct_answer ?? "not provided"}\nTeacher note: ${key?.explanation ?? ""}\nStudent's answer: ${data.answer || "not answered yet"}`,
    );
    return { explanation: text.trim() };
  });

export const getRecommendations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireRole(context, ["student"]);
    const analytics = await studentAnalytics(context.userId, { studentView: true });
    if (!analytics.completed) throw new Error("Complete an exam or a practice set first so recommendations can be based on your results.");
    const result = await aiJson<{ summary: string; recommendations: { topic: string; advice: string; practice: string }[] }>(
      "You are a study coach for a blind or visually impaired school student. Use only the performance data given. Write short sentences that sound natural when read aloud. " +
        "Suggest study methods that work without sight: audio lessons, tactile models, verbal practice, self-quizzing aloud. Give three or four recommendations, weakest topics first.",
      JSON.stringify({ average: analytics.average, subjects: analytics.subjects, topics: analytics.topics.slice(0, 12) }),
      "study_plan",
      {
        type: "object",
        properties: {
          summary: { type: "string" },
          recommendations: { type: "array", items: { type: "object", properties: { topic: { type: "string" }, advice: { type: "string" }, practice: { type: "string" } }, required: ["topic", "advice", "practice"], additionalProperties: false } },
        },
        required: ["summary", "recommendations"],
        additionalProperties: false,
      },
    );
    return result;
  });
