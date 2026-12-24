import { db } from "./auth.server";
import { resultVisible } from "./exam.server";

const PAGE = 1000;

/** Reads every matching row by walking pages, because one response holds at most 1,000 rows. */
export async function allRows<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw new Error("Could not load data");
    if (!data?.length) break;
    out.push(...data);
    if (data.length < PAGE) break;
  }
  return out;
}

export interface TopicStat {
  topic: string;
  subject: string;
  total: number;
  correct: number;
  accuracy: number;
}

export interface StudentAnalytics {
  completed: number;
  average: number;
  best: number;
  trend: { label: string; date: string; percentage: number; subject: string }[];
  subjects: { subject: string; average: number; exams: number }[];
  topics: TopicStat[];
  weakTopics: TopicStat[];
}

/**
 * Performance for one student. With studentView the numbers only include exams whose results
 * the student is allowed to see; teachers pass the exams they own instead.
 */
export async function studentAnalytics(studentId: string, opts: { studentView: boolean; examIds?: string[] }): Promise<StudentAnalytics> {
  const attempts = await allRows((from, to) =>
    db.from("exam_attempts").select("id, exam_id, percentage, submitted_at, status").eq("student_id", studentId).neq("status", "in_progress").order("submitted_at", { ascending: true }).order("id").range(from, to),
  );
  const examIds = [...new Set(attempts.map((a) => a.exam_id))];
  const empty: StudentAnalytics = { completed: 0, average: 0, best: 0, trend: [], subjects: [], topics: [], weakTopics: [] };
  if (!examIds.length) return empty;
  const { data: exams } = await db.from("exams").select("id, title, subject, mode, show_result_instantly, results_published").in("id", examIds);
  const examMap = new Map((exams ?? []).filter((e) => (opts.studentView ? resultVisible(e) : true) && (!opts.examIds || opts.examIds.includes(e.id))).map((e) => [e.id, e]));
  const visible = attempts.filter((a) => examMap.has(a.exam_id) && a.percentage !== null);
  if (!visible.length) return empty;

  const pct = visible.map((a) => a.percentage ?? 0);
  const bySubject = new Map<string, number[]>();
  for (const a of visible) {
    const subject = examMap.get(a.exam_id)?.subject ?? "General";
    bySubject.set(subject, [...(bySubject.get(subject) ?? []), a.percentage ?? 0]);
  }

  const attemptIds = visible.map((a) => a.id);
  const answers = await allRows((from, to) => db.from("answers").select("id, attempt_id, question_id, is_correct").in("attempt_id", attemptIds).order("id").range(from, to));
  const questionIds = [...new Set(answers.map((a) => a.question_id))];
  const questions = questionIds.length ? await allRows((from, to) => db.from("questions").select("id, exam_id, topic, type").in("id", questionIds).order("id").range(from, to)) : [];
  const qMap = new Map(questions.map((q) => [q.id, q]));
  const topicMap = new Map<string, TopicStat>();
  for (const a of answers) {
    const q = qMap.get(a.question_id);
    if (!q || q.type === "descriptive" || a.is_correct === null) continue;
    const subject = examMap.get(q.exam_id)?.subject ?? "General";
    const key = `${subject}::${q.topic}`;
    const stat = topicMap.get(key) ?? { topic: q.topic, subject, total: 0, correct: 0, accuracy: 0 };
    stat.total += 1;
    if (a.is_correct) stat.correct += 1;
    topicMap.set(key, stat);
  }
  const topics = [...topicMap.values()].map((t) => ({ ...t, accuracy: Math.round((t.correct / t.total) * 100) })).sort((a, b) => a.accuracy - b.accuracy);

  return {
    completed: visible.length,
    average: Math.round((pct.reduce((s, p) => s + p, 0) / pct.length) * 10) / 10,
    best: Math.max(...pct),
    trend: visible.map((a) => ({ label: examMap.get(a.exam_id)?.title ?? "Exam", date: a.submitted_at ?? "", percentage: a.percentage ?? 0, subject: examMap.get(a.exam_id)?.subject ?? "General" })),
    subjects: [...bySubject.entries()].map(([subject, list]) => ({ subject, exams: list.length, average: Math.round((list.reduce((s, p) => s + p, 0) / list.length) * 10) / 10 })),
    topics,
    weakTopics: topics.filter((t) => t.accuracy < 60),
  };
}
