//#region node_modules/.nitro/vite/services/ssr/assets/scoring-CzZzEaKf.js
function normalizeAnswer(value) {
	return value.toLowerCase().replace(/[.,!?;:"']+$/g, "").replace(/\s+/g, " ").trim();
}
function isObjective(type) {
	return type === "mcq" || type === "true_false" || type === "fill_blank";
}
/** true / false for an answered objective question, null when unanswered or descriptive. */
function gradeObjective(type, correct, answer) {
	if (!isObjective(type)) return null;
	const given = normalizeAnswer(answer);
	if (!given) return null;
	if (type === "fill_blank") {
		const compact = given.replace(/\s+/g, "");
		return correct.split("|").map(normalizeAnswer).filter(Boolean).some((c) => c === given || c.replace(/\s+/g, "") === compact);
	}
	return normalizeAnswer(correct) === given;
}
/**
* Objective questions are marked automatically. Negative marking applies only to wrong
* multiple-choice and true/false answers, never to unanswered or typed answers.
* Descriptive answers stay unmarked (null) until a teacher reviews them.
*/
function scoreAnswer(q, answer, negativeMarks) {
	if (!isObjective(q.type)) return {
		isCorrect: null,
		awarded: answer.trim() ? null : 0
	};
	const result = gradeObjective(q.type, q.correct, answer);
	if (result === null) return {
		isCorrect: null,
		awarded: 0
	};
	if (result) return {
		isCorrect: true,
		awarded: q.marks
	};
	return {
		isCorrect: false,
		awarded: q.type === "mcq" || q.type === "true_false" ? -Math.abs(negativeMarks) : 0
	};
}
function computeTotals(items) {
	const max = items.reduce((s, i) => s + i.marks, 0);
	const raw = items.reduce((s, i) => s + (i.awarded ?? 0), 0);
	const score = Math.max(0, Math.round(raw * 100) / 100);
	return {
		score,
		max,
		percentage: max > 0 ? Math.round(score / max * 1e3) / 10 : 0,
		pending: items.some((i) => i.awarded === null)
	};
}
function gradeLabel(percentage) {
	if (percentage >= 90) return "Outstanding";
	if (percentage >= 75) return "Very good";
	if (percentage >= 60) return "Good";
	if (percentage >= 40) return "Pass";
	return "Needs improvement";
}
//#endregion
export { gradeLabel as n, scoreAnswer as r, computeTotals as t };
