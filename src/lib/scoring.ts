export type QuestionType = "mcq" | "true_false" | "fill_blank" | "descriptive";

export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.,!?;:"']+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function isObjective(type: string): boolean {
  return type === "mcq" || type === "true_false" || type === "fill_blank";
}

/** true / false for an answered objective question, null when unanswered or descriptive. */
export function gradeObjective(type: string, correct: string, answer: string): boolean | null {
  if (!isObjective(type)) return null;
  const given = normalizeAnswer(answer);
  if (!given) return null;
  if (type === "fill_blank") {
    const compact = given.replace(/\s+/g, "");
    return correct
      .split("|")
      .map(normalizeAnswer)
      .filter(Boolean)
      .some((c) => c === given || c.replace(/\s+/g, "") === compact);
  }
  return normalizeAnswer(correct) === given;
}

export interface ScoredAnswer {
  isCorrect: boolean | null;
  awarded: number | null;
}

/**
 * Objective questions are marked automatically. Negative marking applies only to wrong
 * multiple-choice and true/false answers, never to unanswered or typed answers.
 * Descriptive answers stay unmarked (null) until a teacher reviews them.
 */
export function scoreAnswer(q: { type: string; marks: number; correct: string }, answer: string, negativeMarks: number): ScoredAnswer {
  if (!isObjective(q.type)) return { isCorrect: null, awarded: answer.trim() ? null : 0 };
  const result = gradeObjective(q.type, q.correct, answer);
  if (result === null) return { isCorrect: null, awarded: 0 };
  if (result) return { isCorrect: true, awarded: q.marks };
  const penalised = q.type === "mcq" || q.type === "true_false";
  return { isCorrect: false, awarded: penalised ? -Math.abs(negativeMarks) : 0 };
}

export function computeTotals(items: { marks: number; awarded: number | null }[]): { score: number; max: number; percentage: number; pending: boolean } {
  const max = items.reduce((s, i) => s + i.marks, 0);
  const raw = items.reduce((s, i) => s + (i.awarded ?? 0), 0);
  const score = Math.max(0, Math.round(raw * 100) / 100);
  return { score, max, percentage: max > 0 ? Math.round((score / max) * 1000) / 10 : 0, pending: items.some((i) => i.awarded === null) };
}

export function gradeLabel(percentage: number): string {
  if (percentage >= 90) return "Outstanding";
  if (percentage >= 75) return "Very good";
  if (percentage >= 60) return "Good";
  if (percentage >= 40) return "Pass";
  return "Needs improvement";
}
