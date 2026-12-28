import { a as must, o as notify, r as db, t as audit } from "./auth.server-CmDwVhoS.mjs";
import { r as scoreAnswer, t as computeTotals } from "./scoring-CzZzEaKf.mjs";
import { r as effectiveDeadlineMs } from "./timer-v__NwtNy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analytics.server-BU0Lok3t.js
function attemptDeadlineMs(attempt, exam, nowMs) {
	return effectiveDeadlineMs({
		deadlineMs: new Date(attempt.deadline_at).getTime(),
		pausedAtMs: attempt.paused_at ? new Date(attempt.paused_at).getTime() : null,
		pauseUsedSeconds: attempt.pause_used_seconds
	}, exam.max_pause_minutes, nowMs);
}
async function canStudentAccess(exam, studentId) {
	if (exam.status === "draft") return false;
	if (exam.assign_all) return true;
	const { data } = await db.from("exam_assignments").select("exam_id").eq("exam_id", exam.id).eq("student_id", studentId).maybeSingle();
	return !!data;
}
/** Marks every answer of an attempt and stores the totals. Safe to run again after a teacher review. */
async function gradeAttempt(attemptId) {
	const attempt = must(await db.from("exam_attempts").select("*").eq("id", attemptId).maybeSingle(), "Attempt not found");
	const exam = must(await db.from("exams").select("*").eq("id", attempt.exam_id).maybeSingle(), "Exam not found");
	const questions = must(await db.from("questions").select("id, type, marks").eq("exam_id", exam.id), "Could not load questions");
	const keys = must(await db.from("question_keys").select("question_id, correct_answer").in("question_id", questions.map((q) => q.id).concat(["00000000-0000-0000-0000-000000000000"])), "Could not load answer keys");
	const answers = must(await db.from("answers").select("*").eq("attempt_id", attemptId), "Could not load answers");
	const keyMap = new Map(keys.map((k) => [k.question_id, k.correct_answer]));
	const answerMap = new Map(answers.map((a) => [a.question_id, a]));
	const items = [];
	for (const q of questions) {
		const a = answerMap.get(q.id);
		const text = a?.answer_text ?? "";
		if (q.type === "descriptive") {
			const awarded = !text.trim() ? 0 : a?.reviewed ? a.awarded_marks ?? 0 : null;
			items.push({
				marks: q.marks,
				awarded
			});
			if (a && !text.trim() && !a.reviewed) await db.from("answers").update({
				awarded_marks: 0,
				reviewed: true
			}).eq("id", a.id);
			continue;
		}
		const scored = scoreAnswer({
			type: q.type,
			marks: q.marks,
			correct: keyMap.get(q.id) ?? ""
		}, text, exam.negative_marks);
		items.push({
			marks: q.marks,
			awarded: scored.awarded
		});
		if (a) await db.from("answers").update({
			is_correct: scored.isCorrect,
			awarded_marks: scored.awarded,
			reviewed: true
		}).eq("id", a.id);
	}
	const totals = computeTotals(items);
	return must(await db.from("exam_attempts").update({
		score: totals.score,
		max_score: totals.max,
		percentage: totals.percentage,
		needs_review: totals.pending,
		status: totals.pending ? "submitted" : "graded"
	}).eq("id", attemptId).select("*").single(), "Could not store the result");
}
/**
* Closes an open attempt exactly once: the status change only succeeds while the attempt is
* still in progress, so a second submission (double click, retry, timer plus button) is a no-op.
*/
async function finalizeAttempt(attemptId, auto) {
	const { data: closed, error } = await db.from("exam_attempts").update({
		status: "submitted",
		submitted_at: (/* @__PURE__ */ new Date()).toISOString(),
		paused_at: null
	}).eq("id", attemptId).eq("status", "in_progress").select("*").maybeSingle();
	if (error) throw new Error("Could not submit the exam. Please try again.");
	if (!closed) return {
		attempt: must(await db.from("exam_attempts").select("*").eq("id", attemptId).maybeSingle(), "Attempt not found"),
		alreadySubmitted: true
	};
	const attempt = await gradeAttempt(attemptId);
	const { data: exam } = await db.from("exams").select("title, teacher_id, mode").eq("id", attempt.exam_id).maybeSingle();
	await audit(auto ? null : attempt.student_id, auto ? "attempt.auto_submitted" : "attempt.submitted", "attempt", attemptId, { exam: exam?.title ?? "" });
	await notify(attempt.student_id, auto ? "Exam submitted automatically" : "Exam submitted", `${exam?.title ?? "Your exam"} was submitted${auto ? " when the time ran out" : ""}. All saved answers were recorded.`);
	if (exam && attempt.needs_review && exam.mode === "exam") await notify(exam.teacher_id, "Answers waiting for review", `A descriptive answer in ${exam.title} needs your review.`);
	return {
		attempt,
		alreadySubmitted: false
	};
}
/** Submits attempts whose time ran out while the student was away. Called before lists are read. */
async function finalizeExpired(filter) {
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
		if (attemptDeadlineMs(a, exam, now) + 15e3 < now) await finalizeAttempt(a.id, true);
	}
}
/** A student may see marks when the exam is practice, shows results instantly, or the teacher published them. */
function resultVisible(exam) {
	return exam.mode === "practice" || exam.show_result_instantly || exam.results_published;
}
var PAGE = 1e3;
/** Reads every matching row by walking pages, because one response holds at most 1,000 rows. */
async function allRows(page) {
	const out = [];
	for (let from = 0;; from += PAGE) {
		const { data, error } = await page(from, from + PAGE - 1);
		if (error) throw new Error("Could not load data");
		if (!data?.length) break;
		out.push(...data);
		if (data.length < PAGE) break;
	}
	return out;
}
/**
* Performance for one student. With studentView the numbers only include exams whose results
* the student is allowed to see; teachers pass the exams they own instead.
*/
async function studentAnalytics(studentId, opts) {
	const attempts = await allRows((from, to) => db.from("exam_attempts").select("id, exam_id, percentage, submitted_at, status").eq("student_id", studentId).neq("status", "in_progress").order("submitted_at", { ascending: true }).order("id").range(from, to));
	const examIds = [...new Set(attempts.map((a) => a.exam_id))];
	const empty = {
		completed: 0,
		average: 0,
		best: 0,
		trend: [],
		subjects: [],
		topics: [],
		weakTopics: []
	};
	if (!examIds.length) return empty;
	const { data: exams } = await db.from("exams").select("id, title, subject, mode, show_result_instantly, results_published").in("id", examIds);
	const examMap = new Map((exams ?? []).filter((e) => (opts.studentView ? resultVisible(e) : true) && (!opts.examIds || opts.examIds.includes(e.id))).map((e) => [e.id, e]));
	const visible = attempts.filter((a) => examMap.has(a.exam_id) && a.percentage !== null);
	if (!visible.length) return empty;
	const pct = visible.map((a) => a.percentage ?? 0);
	const bySubject = /* @__PURE__ */ new Map();
	for (const a of visible) {
		const subject = examMap.get(a.exam_id)?.subject ?? "General";
		bySubject.set(subject, [...bySubject.get(subject) ?? [], a.percentage ?? 0]);
	}
	const attemptIds = visible.map((a) => a.id);
	const answers = await allRows((from, to) => db.from("answers").select("id, attempt_id, question_id, is_correct").in("attempt_id", attemptIds).order("id").range(from, to));
	const questionIds = [...new Set(answers.map((a) => a.question_id))];
	const questions = questionIds.length ? await allRows((from, to) => db.from("questions").select("id, exam_id, topic, type").in("id", questionIds).order("id").range(from, to)) : [];
	const qMap = new Map(questions.map((q) => [q.id, q]));
	const topicMap = /* @__PURE__ */ new Map();
	for (const a of answers) {
		const q = qMap.get(a.question_id);
		if (!q || q.type === "descriptive" || a.is_correct === null) continue;
		const subject = examMap.get(q.exam_id)?.subject ?? "General";
		const key = `${subject}::${q.topic}`;
		const stat = topicMap.get(key) ?? {
			topic: q.topic,
			subject,
			total: 0,
			correct: 0,
			accuracy: 0
		};
		stat.total += 1;
		if (a.is_correct) stat.correct += 1;
		topicMap.set(key, stat);
	}
	const topics = [...topicMap.values()].map((t) => ({
		...t,
		accuracy: Math.round(t.correct / t.total * 100)
	})).sort((a, b) => a.accuracy - b.accuracy);
	return {
		completed: visible.length,
		average: Math.round(pct.reduce((s, p) => s + p, 0) / pct.length * 10) / 10,
		best: Math.max(...pct),
		trend: visible.map((a) => ({
			label: examMap.get(a.exam_id)?.title ?? "Exam",
			date: a.submitted_at ?? "",
			percentage: a.percentage ?? 0,
			subject: examMap.get(a.exam_id)?.subject ?? "General"
		})),
		subjects: [...bySubject.entries()].map(([subject, list]) => ({
			subject,
			exams: list.length,
			average: Math.round(list.reduce((s, p) => s + p, 0) / list.length * 10) / 10
		})),
		topics,
		weakTopics: topics.filter((t) => t.accuracy < 60)
	};
}
//#endregion
export { finalizeExpired as a, studentAnalytics as c, finalizeAttempt as i, attemptDeadlineMs as n, gradeAttempt as o, canStudentAccess as r, resultVisible as s, allRows as t };
