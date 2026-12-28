import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { a as object, i as number, n as array, o as string, r as boolean } from "../_libs/zod.mjs";
import { a as must, n as createServerRpc, r as db, s as requireRole, t as audit } from "./auth.server-CmDwVhoS.mjs";
import { n as aiText, t as aiJson } from "./ai.server-CUf2kA1d.mjs";
import { i as effectivePauseSeconds, t as allowedSeconds } from "./timer-v__NwtNy.mjs";
import { a as finalizeExpired, c as studentAnalytics, i as finalizeAttempt, n as attemptDeadlineMs, r as canStudentAccess, s as resultVisible } from "./analytics.server-BU0Lok3t.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student.functions-DdXmHUGG.js
var idInput = (d) => object({ id: string().uuid() }).parse(d);
var optionsSchema = array(object({
	key: string(),
	text: string()
}));
var parseOptions = (v) => {
	const r = optionsSchema.safeParse(v);
	return r.success ? r.data : [];
};
var getStudentHome_createServerFn_handler = createServerRpc({
	id: "87cba61027f932d4de1a8bf861254a22a6959aa704ebdb70233f8cc66d324712",
	name: "getStudentHome",
	filename: "src/lib/student.functions.ts"
}, (opts) => getStudentHome.__executeServer(opts));
var getStudentHome = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getStudentHome_createServerFn_handler, async ({ context }) => {
	await requireRole(context, ["student"]);
	await finalizeExpired({ studentId: context.userId });
	const [examsRes, assignedRes, attemptsRes] = await Promise.all([
		db.from("exams").select("*").neq("status", "draft").order("created_at", { ascending: false }).limit(200),
		db.from("exam_assignments").select("exam_id").eq("student_id", context.userId),
		db.from("exam_attempts").select("id, exam_id, status, percentage, score, max_score, submitted_at, started_at").eq("student_id", context.userId).order("started_at", { ascending: false }).limit(500)
	]);
	const assigned = new Set((assignedRes.data ?? []).map((a) => a.exam_id));
	const exams = must(examsRes, "Could not load exams").filter((e) => e.assign_all || assigned.has(e.id));
	const attempts = attemptsRes.data ?? [];
	const ids = exams.map((e) => e.id);
	const { data: qs } = ids.length ? await db.from("questions").select("exam_id, marks").in("exam_id", ids).limit(5e3) : { data: [] };
	const teacherIds = [...new Set(exams.map((e) => e.teacher_id))];
	const { data: teachers } = teacherIds.length ? await db.from("profiles").select("id, full_name").in("id", teacherIds) : { data: [] };
	const now = Date.now();
	return {
		exams: exams.map((e) => {
			const mine = attempts.filter((a) => a.exam_id === e.id);
			const open = mine.find((a) => a.status === "in_progress");
			const done = mine.find((a) => a.status !== "in_progress");
			const questions = (qs ?? []).filter((q) => q.exam_id === e.id);
			let state;
			if (open) state = "in_progress";
			else if (done && e.mode === "exam") state = "completed";
			else if (e.status === "closed" || e.ends_at && new Date(e.ends_at).getTime() < now) state = "closed";
			else if (e.starts_at && new Date(e.starts_at).getTime() > now) state = "upcoming";
			else state = "available";
			const visible = resultVisible(e);
			return {
				id: e.id,
				title: e.title,
				subject: e.subject,
				description: e.description,
				mode: e.mode,
				durationMinutes: e.duration_minutes,
				negativeMarks: e.negative_marks,
				startsAt: e.starts_at,
				endsAt: e.ends_at,
				questionCount: questions.length,
				totalMarks: questions.reduce((s, q) => s + q.marks, 0),
				teacher: teachers?.find((t) => t.id === e.teacher_id)?.full_name ?? "Teacher",
				state,
				openAttemptId: open?.id ?? null,
				lastAttemptId: done?.id ?? null,
				lastPercentage: done && visible ? done.percentage : null,
				attempts: mine.filter((a) => a.status !== "in_progress").length
			};
		}),
		analytics: await studentAnalytics(context.userId, { studentView: true })
	};
});
var getExamIntro_createServerFn_handler = createServerRpc({
	id: "18071a172d4a978b3f7d9ee029f4e1f542d36d3f9cb3d9825d7e3dc6b8fb9358",
	name: "getExamIntro",
	filename: "src/lib/student.functions.ts"
}, (opts) => getExamIntro.__executeServer(opts));
var getExamIntro = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getExamIntro_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["student"]);
	const exam = must(await db.from("exams").select("*").eq("id", data.id).maybeSingle(), "Exam not found");
	if (!await canStudentAccess(exam, context.userId)) throw new Error("This exam is not assigned to you.");
	await finalizeExpired({
		studentId: context.userId,
		examId: exam.id
	});
	const { data: qs } = await db.from("questions").select("type, marks").eq("exam_id", exam.id);
	const { data: mine } = await db.from("exam_attempts").select("id, status").eq("exam_id", exam.id).eq("student_id", context.userId).order("started_at", { ascending: false });
	const { data: profile } = await db.from("profiles").select("extra_time_percent").eq("id", context.userId).maybeSingle();
	const { data: teacher } = await db.from("profiles").select("full_name").eq("id", exam.teacher_id).maybeSingle();
	const now = Date.now();
	const open = mine?.find((a) => a.status === "in_progress");
	const done = mine?.find((a) => a.status !== "in_progress");
	let state;
	if (open) state = "in_progress";
	else if (done && exam.mode === "exam") state = "completed";
	else if (exam.status === "closed" || exam.ends_at && new Date(exam.ends_at).getTime() < now) state = "closed";
	else if (exam.starts_at && new Date(exam.starts_at).getTime() > now) state = "upcoming";
	else state = "available";
	const counts = {};
	for (const q of qs ?? []) counts[q.type] = (counts[q.type] ?? 0) + 1;
	const extra = profile?.extra_time_percent ?? 0;
	return {
		id: exam.id,
		title: exam.title,
		subject: exam.subject,
		description: exam.description,
		instructions: exam.instructions,
		mode: exam.mode,
		durationMinutes: exam.duration_minutes,
		allowedMinutes: Math.round(allowedSeconds(exam.duration_minutes, extra) / 60),
		extraTimePercent: extra,
		negativeMarks: exam.negative_marks,
		allowPause: exam.allow_pause,
		maxPauseMinutes: exam.max_pause_minutes,
		showResultInstantly: resultVisible(exam),
		startsAt: exam.starts_at,
		endsAt: exam.ends_at,
		questionCount: qs?.length ?? 0,
		totalMarks: (qs ?? []).reduce((s, q) => s + q.marks, 0),
		typeCounts: counts,
		teacher: teacher?.full_name ?? "Teacher",
		state,
		openAttemptId: open?.id ?? null,
		lastAttemptId: done?.id ?? null
	};
});
var startAttempt_createServerFn_handler = createServerRpc({
	id: "f153f931711e87260993e2b887f4c3d628147f66b64cad61528736de26bf91dc",
	name: "startAttempt",
	filename: "src/lib/student.functions.ts"
}, (opts) => startAttempt.__executeServer(opts));
var startAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(startAttempt_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["student"]);
	const exam = must(await db.from("exams").select("*").eq("id", data.id).maybeSingle(), "Exam not found");
	if (!await canStudentAccess(exam, context.userId)) throw new Error("This exam is not assigned to you.");
	await finalizeExpired({
		studentId: context.userId,
		examId: exam.id
	});
	const { data: mine } = await db.from("exam_attempts").select("id, status").eq("exam_id", exam.id).eq("student_id", context.userId);
	const open = mine?.find((a) => a.status === "in_progress");
	if (open) return {
		attemptId: open.id,
		resumed: true
	};
	const now = Date.now();
	if (exam.status !== "published") throw new Error("This exam is closed.");
	if (exam.starts_at && new Date(exam.starts_at).getTime() > now) throw new Error("This exam has not opened yet.");
	if (exam.ends_at && new Date(exam.ends_at).getTime() < now) throw new Error("This exam is closed.");
	if (exam.mode === "exam" && mine?.length) throw new Error("You have already submitted this exam.");
	const { count } = await db.from("questions").select("id", {
		count: "exact",
		head: true
	}).eq("exam_id", exam.id);
	if (!count) throw new Error("This exam has no questions yet.");
	const { data: profile } = await db.from("profiles").select("extra_time_percent").eq("id", context.userId).maybeSingle();
	const deadline = new Date(now + allowedSeconds(exam.duration_minutes, profile?.extra_time_percent ?? 0) * 1e3).toISOString();
	const { data: created, error } = await db.from("exam_attempts").insert({
		exam_id: exam.id,
		student_id: context.userId,
		deadline_at: deadline
	}).select("id").single();
	if (error || !created) {
		const { data: again } = await db.from("exam_attempts").select("id").eq("exam_id", exam.id).eq("student_id", context.userId).eq("status", "in_progress").maybeSingle();
		if (again) return {
			attemptId: again.id,
			resumed: true
		};
		throw new Error("Could not start the exam. Please try again.");
	}
	await audit(context.userId, "attempt.started", "attempt", created.id, { exam: exam.title });
	return {
		attemptId: created.id,
		resumed: false
	};
});
async function loadOwnAttempt(attemptId, userId) {
	const attempt = must(await db.from("exam_attempts").select("*").eq("id", attemptId).maybeSingle(), "Attempt not found");
	if (attempt.student_id !== userId) throw new Error("This attempt belongs to another student.");
	return {
		attempt,
		exam: must(await db.from("exams").select("*").eq("id", attempt.exam_id).maybeSingle(), "Exam not found")
	};
}
var getAttemptSession_createServerFn_handler = createServerRpc({
	id: "f67045d2c7d4c2e56c08d4be585ddbe11bf211a088338d85df8a67931263d258",
	name: "getAttemptSession",
	filename: "src/lib/student.functions.ts"
}, (opts) => getAttemptSession.__executeServer(opts));
var getAttemptSession = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getAttemptSession_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["student"]);
	let { attempt, exam } = await loadOwnAttempt(data.id, context.userId);
	const now = Date.now();
	if (attempt.status === "in_progress" && attemptDeadlineMs(attempt, exam, now) + 15e3 < now) attempt = (await finalizeAttempt(attempt.id, true)).attempt;
	if (attempt.status !== "in_progress") return {
		open: false,
		attemptId: attempt.id
	};
	const questions = must(await db.from("questions").select("id, position, type, text, options, marks, topic").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions");
	const { data: answers } = await db.from("answers").select("question_id, answer_text, bookmarked").eq("attempt_id", attempt.id);
	return {
		open: true,
		attemptId: attempt.id,
		exam: {
			id: exam.id,
			title: exam.title,
			subject: exam.subject,
			mode: exam.mode,
			negativeMarks: exam.negative_marks,
			allowPause: exam.allow_pause,
			maxPauseMinutes: exam.max_pause_minutes,
			durationMinutes: exam.duration_minutes
		},
		questions: questions.map((q) => ({
			id: q.id,
			type: q.type,
			text: q.text,
			options: parseOptions(q.options),
			marks: q.marks,
			topic: q.topic
		})),
		answers: (answers ?? []).map((a) => ({
			questionId: a.question_id,
			text: a.answer_text,
			bookmarked: a.bookmarked
		})),
		currentPosition: attempt.current_position,
		deadlineMs: attemptDeadlineMs(attempt, exam, now),
		paused: !!attempt.paused_at,
		pauseRemainingSeconds: Math.max(0, exam.max_pause_minutes * 60 - attempt.pause_used_seconds - effectivePauseSeconds(attempt.paused_at ? new Date(attempt.paused_at).getTime() : null, now, exam.max_pause_minutes, attempt.pause_used_seconds)),
		serverNowMs: now
	};
});
var saveAnswer_createServerFn_handler = createServerRpc({
	id: "affc057fa4d8787a044570f09e8aa8109c81196351768b509090242e7b9acfb2",
	name: "saveAnswer",
	filename: "src/lib/student.functions.ts"
}, (opts) => saveAnswer.__executeServer(opts));
var saveAnswer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	questionId: string().uuid(),
	text: string().max(6e3),
	bookmarked: boolean()
}).parse(d)).handler(saveAnswer_createServerFn_handler, async ({ data, context }) => {
	const { attempt, exam } = await loadOwnAttempt(data.attemptId, context.userId);
	const now = Date.now();
	if (attempt.status !== "in_progress") return {
		saved: false,
		reason: "submitted"
	};
	if (attempt.paused_at) return {
		saved: false,
		reason: "paused"
	};
	if (attemptDeadlineMs(attempt, exam, now) + 15e3 < now) return {
		saved: false,
		reason: "time_up"
	};
	const { data: q } = await db.from("questions").select("id").eq("id", data.questionId).eq("exam_id", exam.id).maybeSingle();
	if (!q) throw new Error("That question is not part of this exam.");
	const { error } = await db.from("answers").upsert({
		attempt_id: attempt.id,
		question_id: data.questionId,
		answer_text: data.text,
		bookmarked: data.bookmarked,
		updated_at: new Date(now).toISOString()
	}, { onConflict: "attempt_id,question_id" });
	if (error) throw new Error("Your answer could not be saved. Please try again.");
	return {
		saved: true,
		savedAtMs: now
	};
});
var syncAttempt_createServerFn_handler = createServerRpc({
	id: "d08c997d78fac5cccccb8f48f7130ce0ac7e3231597b1985d9d31564ac61a3fa",
	name: "syncAttempt",
	filename: "src/lib/student.functions.ts"
}, (opts) => syncAttempt.__executeServer(opts));
var syncAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	position: number().int().min(0).max(1e3)
}).parse(d)).handler(syncAttempt_createServerFn_handler, async ({ data, context }) => {
	let { attempt, exam } = await loadOwnAttempt(data.attemptId, context.userId);
	const now = Date.now();
	if (attempt.status === "in_progress" && attemptDeadlineMs(attempt, exam, now) + 15e3 < now) attempt = (await finalizeAttempt(attempt.id, true)).attempt;
	if (attempt.status !== "in_progress") return { open: false };
	await db.from("exam_attempts").update({
		current_position: data.position,
		last_seen_at: new Date(now).toISOString()
	}).eq("id", attempt.id).eq("status", "in_progress");
	return {
		open: true,
		deadlineMs: attemptDeadlineMs(attempt, exam, now),
		serverNowMs: now,
		paused: !!attempt.paused_at,
		extensionMinutes: attempt.extension_minutes
	};
});
var setAttemptPaused_createServerFn_handler = createServerRpc({
	id: "5e825a10cd414e85332cb1ef895790c7642bc094f2fe257838be2889e26866de",
	name: "setAttemptPaused",
	filename: "src/lib/student.functions.ts"
}, (opts) => setAttemptPaused.__executeServer(opts));
var setAttemptPaused = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	paused: boolean()
}).parse(d)).handler(setAttemptPaused_createServerFn_handler, async ({ data, context }) => {
	const { attempt, exam } = await loadOwnAttempt(data.attemptId, context.userId);
	if (attempt.status !== "in_progress") throw new Error("This exam has already been submitted.");
	if (!exam.allow_pause) throw new Error("Pausing is not allowed in this exam.");
	const now = Date.now();
	if (data.paused) {
		if (attempt.paused_at) return {
			paused: true,
			deadlineMs: attemptDeadlineMs(attempt, exam, now),
			serverNowMs: now
		};
		if (exam.max_pause_minutes * 60 - attempt.pause_used_seconds <= 0) throw new Error("You have used all of your pause time.");
		const updated = must(await db.from("exam_attempts").update({ paused_at: new Date(now).toISOString() }).eq("id", attempt.id).eq("status", "in_progress").select("*").single(), "Could not pause");
		await audit(context.userId, "attempt.paused", "attempt", attempt.id);
		return {
			paused: true,
			deadlineMs: attemptDeadlineMs(updated, exam, now),
			serverNowMs: now
		};
	}
	if (!attempt.paused_at) return {
		paused: false,
		deadlineMs: attemptDeadlineMs(attempt, exam, now),
		serverNowMs: now
	};
	const used = effectivePauseSeconds(new Date(attempt.paused_at).getTime(), now, exam.max_pause_minutes, attempt.pause_used_seconds);
	const updated = must(await db.from("exam_attempts").update({
		paused_at: null,
		pause_used_seconds: attempt.pause_used_seconds + used,
		deadline_at: new Date(new Date(attempt.deadline_at).getTime() + used * 1e3).toISOString()
	}).eq("id", attempt.id).eq("status", "in_progress").select("*").single(), "Could not resume");
	await audit(context.userId, "attempt.resumed", "attempt", attempt.id, { paused_seconds: used });
	return {
		paused: false,
		deadlineMs: attemptDeadlineMs(updated, exam, now),
		serverNowMs: now
	};
});
var submitAttempt_createServerFn_handler = createServerRpc({
	id: "bbbcf35bbc3e6cf6b9cd369c06816fc1133eba3ece951161e15fd46382b40cb8",
	name: "submitAttempt",
	filename: "src/lib/student.functions.ts"
}, (opts) => submitAttempt.__executeServer(opts));
var submitAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	auto: boolean()
}).parse(d)).handler(submitAttempt_createServerFn_handler, async ({ data, context }) => {
	await loadOwnAttempt(data.attemptId, context.userId);
	const { alreadySubmitted } = await finalizeAttempt(data.attemptId, data.auto);
	return {
		attemptId: data.attemptId,
		alreadySubmitted
	};
});
var getResult_createServerFn_handler = createServerRpc({
	id: "7d60e97e5213561dddb144ea2e64fc275d944d873be1e4d11e9aebd9f8d1fd05",
	name: "getResult",
	filename: "src/lib/student.functions.ts"
}, (opts) => getResult.__executeServer(opts));
var getResult = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getResult_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["student"]);
	const { attempt, exam } = await loadOwnAttempt(data.id, context.userId);
	if (attempt.status === "in_progress") return {
		ready: false,
		attemptId: attempt.id
	};
	const visible = resultVisible(exam);
	const questions = must(await db.from("questions").select("id, position, type, text, options, marks, topic").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions");
	const { data: answers } = await db.from("answers").select("*").eq("attempt_id", attempt.id);
	const { data: keys } = visible ? await db.from("question_keys").select("*").in("question_id", questions.map((q) => q.id)) : { data: [] };
	const answered = (answers ?? []).filter((a) => a.answer_text.trim()).length;
	return {
		ready: true,
		attemptId: attempt.id,
		exam: {
			id: exam.id,
			title: exam.title,
			subject: exam.subject,
			mode: exam.mode,
			negativeMarks: exam.negative_marks
		},
		status: attempt.status,
		submittedAt: attempt.submitted_at,
		startedAt: attempt.started_at,
		answered,
		total: questions.length,
		visible,
		score: visible ? attempt.score : null,
		maxScore: attempt.max_score,
		percentage: visible ? attempt.percentage : null,
		needsReview: attempt.needs_review,
		items: questions.map((q) => {
			const a = answers?.find((x) => x.question_id === q.id);
			const k = keys?.find((x) => x.question_id === q.id);
			return {
				id: q.id,
				type: q.type,
				text: q.text,
				options: parseOptions(q.options),
				marks: q.marks,
				topic: q.topic,
				answer: a?.answer_text ?? "",
				isCorrect: visible ? a?.is_correct ?? null : null,
				awarded: visible ? a?.awarded_marks ?? (a ? null : 0) : null,
				correct: visible ? k?.correct_answer ?? "" : "",
				explanation: visible ? k?.explanation ?? "" : "",
				teacherFeedback: visible ? a?.teacher_feedback ?? "" : "",
				reviewed: a?.reviewed ?? true
			};
		})
	};
});
var getHistory_createServerFn_handler = createServerRpc({
	id: "a80891c786eac0d9d86f471e12d3b7099b4a4b4b6daacee7274ecc84f7386b42",
	name: "getHistory",
	filename: "src/lib/student.functions.ts"
}, (opts) => getHistory.__executeServer(opts));
var getHistory = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getHistory_createServerFn_handler, async ({ context }) => {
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
			return {
				id: a.id,
				title: e?.title ?? "Exam",
				subject: e?.subject ?? "General",
				mode: e?.mode ?? "exam",
				submittedAt: a.submitted_at,
				status: a.status,
				visible,
				needsReview: a.needs_review,
				score: visible ? a.score : null,
				maxScore: a.max_score,
				percentage: visible ? a.percentage : null
			};
		}),
		analytics
	};
});
var explainQuestion_createServerFn_handler = createServerRpc({
	id: "97bb74955fff536609b5bce6fa8f76e4b462b075a42ca1995e63b47bea459caa",
	name: "explainQuestion",
	filename: "src/lib/student.functions.ts"
}, (opts) => explainQuestion.__executeServer(opts));
var explainQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	questionId: string().uuid(),
	answer: string().max(2e3)
}).parse(d)).handler(explainQuestion_createServerFn_handler, async ({ data, context }) => {
	const { exam } = await loadOwnAttempt(data.attemptId, context.userId);
	if (exam.mode !== "practice") throw new Error("Explanations are only available in practice sets, not during exams.");
	const q = must(await db.from("questions").select("id, type, text, options").eq("id", data.questionId).eq("exam_id", exam.id).maybeSingle(), "Question not found");
	const { data: key } = await db.from("question_keys").select("correct_answer, explanation").eq("question_id", q.id).maybeSingle();
	const options = parseOptions(q.options).map((o) => `${o.key}. ${o.text}`).join("; ");
	return { explanation: (await aiText("You are a patient tutor for a blind student practising for exams. Reply in three to five short spoken sentences, plain text only, no symbols, lists or markdown. Explain the idea behind the question, say what the correct answer is and why, and if the student's answer was wrong, gently explain the mistake.", `Question: ${q.text}\n${options ? `Options: ${options}\n` : ""}Correct answer: ${key?.correct_answer ?? "not provided"}\nTeacher note: ${key?.explanation ?? ""}\nStudent's answer: ${data.answer || "not answered yet"}`)).trim() };
});
var getRecommendations_createServerFn_handler = createServerRpc({
	id: "ce7a33299b065157fd297e80b25f5fc50a5b2253b115c8e9de108689f2382ae5",
	name: "getRecommendations",
	filename: "src/lib/student.functions.ts"
}, (opts) => getRecommendations.__executeServer(opts));
var getRecommendations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(getRecommendations_createServerFn_handler, async ({ context }) => {
	await requireRole(context, ["student"]);
	const analytics = await studentAnalytics(context.userId, { studentView: true });
	if (!analytics.completed) throw new Error("Complete an exam or a practice set first so recommendations can be based on your results.");
	return await aiJson("You are a study coach for a blind or visually impaired school student. Use only the performance data given. Write short sentences that sound natural when read aloud. Suggest study methods that work without sight: audio lessons, tactile models, verbal practice, self-quizzing aloud. Give three or four recommendations, weakest topics first.", JSON.stringify({
		average: analytics.average,
		subjects: analytics.subjects,
		topics: analytics.topics.slice(0, 12)
	}), "study_plan", {
		type: "object",
		properties: {
			summary: { type: "string" },
			recommendations: {
				type: "array",
				items: {
					type: "object",
					properties: {
						topic: { type: "string" },
						advice: { type: "string" },
						practice: { type: "string" }
					},
					required: [
						"topic",
						"advice",
						"practice"
					],
					additionalProperties: false
				}
			}
		},
		required: ["summary", "recommendations"],
		additionalProperties: false
	});
});
//#endregion
export { explainQuestion_createServerFn_handler, getAttemptSession_createServerFn_handler, getExamIntro_createServerFn_handler, getHistory_createServerFn_handler, getRecommendations_createServerFn_handler, getResult_createServerFn_handler, getStudentHome_createServerFn_handler, saveAnswer_createServerFn_handler, setAttemptPaused_createServerFn_handler, startAttempt_createServerFn_handler, submitAttempt_createServerFn_handler, syncAttempt_createServerFn_handler };
