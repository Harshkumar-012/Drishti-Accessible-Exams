import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { a as object, i as number, n as array, o as string, r as boolean, t as _enum } from "../_libs/zod.mjs";
import { a as must, n as createServerRpc, o as notify, r as db, s as requireRole, t as audit } from "./auth.server-CmDwVhoS.mjs";
import { t as aiJson } from "./ai.server-CUf2kA1d.mjs";
import { a as finalizeExpired, c as studentAnalytics, n as attemptDeadlineMs, o as gradeAttempt, t as allRows } from "./analytics.server-BU0Lok3t.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.functions-l_8N2cO8.js
var idInput = (d) => object({ id: string().uuid() }).parse(d);
var optionsSchema = array(object({
	key: string().min(1).max(2),
	text: string().trim().min(1).max(500)
}));
var parseOptions = (v) => {
	const r = array(object({
		key: string(),
		text: string()
	})).safeParse(v);
	return r.success ? r.data : [];
};
/** Teachers manage their own exams; administrators may manage any exam. */
async function staff(ctx) {
	return { isAdmin: (await requireRole(ctx, ["teacher", "admin"])).includes("admin") };
}
async function ownedExam(ctx, examId) {
	const { isAdmin } = await staff(ctx);
	const exam = must(await db.from("exams").select("*").eq("id", examId).maybeSingle(), "Exam not found");
	if (!isAdmin && exam.teacher_id !== ctx.userId) throw new Error("This exam belongs to another teacher.");
	return exam;
}
async function ownedAttempt(ctx, attemptId) {
	const attempt = must(await db.from("exam_attempts").select("*").eq("id", attemptId).maybeSingle(), "Attempt not found");
	return {
		attempt,
		exam: await ownedExam(ctx, attempt.exam_id)
	};
}
async function examScope(ctx) {
	const { isAdmin } = await staff(ctx);
	let q = db.from("exams").select("*").order("created_at", { ascending: false }).limit(500);
	if (!isAdmin) q = q.eq("teacher_id", ctx.userId);
	return must(await q, "Could not load exams");
}
var getTeacherDashboard_createServerFn_handler = createServerRpc({
	id: "c27e70706e446145ef2283a430b560796c9aa9a87820dc181dbeaf8b31ec93d7",
	name: "getTeacherDashboard",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => getTeacherDashboard.__executeServer(opts));
var getTeacherDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getTeacherDashboard_createServerFn_handler, async ({ context }) => {
	const exams = await examScope(context);
	const ids = exams.map((e) => e.id);
	if (!ids.length) return {
		exams: [],
		totals: {
			exams: 0,
			published: 0,
			attempts: 0,
			pendingReview: 0,
			average: 0,
			live: 0
		},
		bySubject: [],
		recent: []
	};
	for (const id of ids) await finalizeExpired({ examId: id });
	const attempts = await allRows((from, to) => db.from("exam_attempts").select("id, exam_id, student_id, status, percentage, needs_review, submitted_at, started_at").in("exam_id", ids).order("started_at", { ascending: false }).order("id").range(from, to));
	const questions = await allRows((from, to) => db.from("questions").select("id, exam_id").in("exam_id", ids).order("id").range(from, to));
	const done = attempts.filter((a) => a.status !== "in_progress" && a.percentage !== null);
	const studentIds = [...new Set(attempts.slice(0, 8).map((a) => a.student_id))];
	const { data: students } = studentIds.length ? await db.from("profiles").select("id, full_name").in("id", studentIds) : { data: [] };
	const subjectMap = /* @__PURE__ */ new Map();
	for (const a of done) {
		const subject = exams.find((e) => e.id === a.exam_id)?.subject ?? "General";
		subjectMap.set(subject, [...subjectMap.get(subject) ?? [], a.percentage ?? 0]);
	}
	return {
		exams: exams.map((e) => {
			const mine = attempts.filter((a) => a.exam_id === e.id);
			const finished = mine.filter((a) => a.status !== "in_progress" && a.percentage !== null);
			return {
				id: e.id,
				title: e.title,
				subject: e.subject,
				mode: e.mode,
				status: e.status,
				durationMinutes: e.duration_minutes,
				resultsPublished: e.results_published,
				createdAt: e.created_at,
				questions: questions.filter((q) => q.exam_id === e.id).length,
				attempts: mine.length,
				live: mine.filter((a) => a.status === "in_progress").length,
				pendingReview: mine.filter((a) => a.needs_review).length,
				average: finished.length ? Math.round(finished.reduce((s, a) => s + (a.percentage ?? 0), 0) / finished.length) : null
			};
		}),
		totals: {
			exams: exams.length,
			published: exams.filter((e) => e.status === "published").length,
			attempts: attempts.length,
			pendingReview: attempts.filter((a) => a.needs_review).length,
			average: done.length ? Math.round(done.reduce((s, a) => s + (a.percentage ?? 0), 0) / done.length) : 0,
			live: attempts.filter((a) => a.status === "in_progress").length
		},
		bySubject: [...subjectMap.entries()].map(([subject, list]) => ({
			subject,
			average: Math.round(list.reduce((s, p) => s + p, 0) / list.length),
			attempts: list.length
		})),
		recent: attempts.slice(0, 8).map((a) => ({
			id: a.id,
			examId: a.exam_id,
			exam: exams.find((e) => e.id === a.exam_id)?.title ?? "Exam",
			student: students?.find((s) => s.id === a.student_id)?.full_name ?? "Student",
			status: a.status,
			percentage: a.percentage,
			needsReview: a.needs_review,
			at: a.submitted_at ?? a.started_at
		}))
	};
});
var examSchema = object({
	id: string().uuid().optional(),
	title: string().trim().min(3, "Give the exam a title of at least 3 characters").max(150),
	subject: string().trim().min(2, "Enter a subject").max(80),
	description: string().trim().max(500),
	instructions: string().trim().max(3e3),
	mode: _enum(["exam", "practice"]),
	duration_minutes: number().int().min(1, "Duration must be at least 1 minute").max(600),
	negative_marks: number().min(0).max(10),
	starts_at: string().datetime().nullable(),
	ends_at: string().datetime().nullable(),
	show_result_instantly: boolean(),
	allow_pause: boolean(),
	max_pause_minutes: number().int().min(0).max(120)
});
var saveExam_createServerFn_handler = createServerRpc({
	id: "0054f98eca9925579b81382599cd1720c34967f70a8daf1472e2e54a0b77baa6",
	name: "saveExam",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => saveExam.__executeServer(opts));
var saveExam = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => examSchema.parse(d)).handler(saveExam_createServerFn_handler, async ({ data, context }) => {
	if (data.starts_at && data.ends_at && new Date(data.ends_at) <= new Date(data.starts_at)) throw new Error("The closing time must be after the opening time.");
	const { id, ...fields } = data;
	if (id) {
		await ownedExam(context, id);
		must(await db.from("exams").update({
			...fields,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		}).eq("id", id).select("id").single(), "Could not save the exam");
		await audit(context.userId, "exam.updated", "exam", id, { title: fields.title });
		return { id };
	}
	await staff(context);
	const row = must(await db.from("exams").insert({
		...fields,
		teacher_id: context.userId
	}).select("id").single(), "Could not create the exam");
	await audit(context.userId, "exam.created", "exam", row.id, { title: fields.title });
	return { id: row.id };
});
var deleteExam_createServerFn_handler = createServerRpc({
	id: "6178df1ed6787d81eed4536a84001c2dba1758815ac01e1140ab4232a9b9dd9a",
	name: "deleteExam",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => deleteExam.__executeServer(opts));
var deleteExam = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(deleteExam_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.id);
	const { error } = await db.from("exams").delete().eq("id", exam.id);
	if (error) throw new Error("Could not delete the exam.");
	await audit(context.userId, "exam.deleted", "exam", exam.id, { title: exam.title });
	return { ok: true };
});
var setExamStatus_createServerFn_handler = createServerRpc({
	id: "a9cba8988eee00e2f0cfd7e95f11bb256f54b5ab42db7854f0ca03b9385474e1",
	name: "setExamStatus",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => setExamStatus.__executeServer(opts));
var setExamStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	status: _enum([
		"draft",
		"published",
		"closed"
	])
}).parse(d)).handler(setExamStatus_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.id);
	if (data.status === "published") {
		const { count } = await db.from("questions").select("id", {
			count: "exact",
			head: true
		}).eq("exam_id", exam.id);
		if (!count) throw new Error("Add at least one question before publishing.");
	}
	must(await db.from("exams").update({
		status: data.status,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", exam.id).select("id").single(), "Could not update the exam");
	await audit(context.userId, `exam.${data.status}`, "exam", exam.id, { title: exam.title });
	if (data.status === "published" && exam.status !== "published") {
		const targets = exam.assign_all ? (await db.from("user_roles").select("user_id").eq("role", "student").limit(1e3)).data?.map((r) => r.user_id) ?? [] : (await db.from("exam_assignments").select("student_id").eq("exam_id", exam.id).limit(1e3)).data?.map((r) => r.student_id) ?? [];
		if (targets.length) await db.from("notifications").insert(targets.map((user_id) => ({
			user_id,
			title: exam.mode === "practice" ? "New practice set" : "New exam available",
			body: `${exam.title} is open. It lasts ${exam.duration_minutes} minutes.`
		})));
	}
	return { ok: true };
});
var publishResults_createServerFn_handler = createServerRpc({
	id: "f419dc238cdbb7639fccf41ecac2a2c78cc16bd16525b3853d94d1875ad8d1df",
	name: "publishResults",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => publishResults.__executeServer(opts));
var publishResults = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	published: boolean()
}).parse(d)).handler(publishResults_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.id);
	if (data.published) {
		const { count } = await db.from("exam_attempts").select("id", {
			count: "exact",
			head: true
		}).eq("exam_id", exam.id).eq("needs_review", true);
		if (count) throw new Error(`${count} ${count === 1 ? "attempt still has" : "attempts still have"} descriptive answers to review. Review them before publishing results.`);
	}
	must(await db.from("exams").update({ results_published: data.published }).eq("id", exam.id).select("id").single(), "Could not update results");
	await audit(context.userId, data.published ? "results.published" : "results.withdrawn", "exam", exam.id, { title: exam.title });
	if (data.published) {
		const { data: attempts } = await db.from("exam_attempts").select("student_id").eq("exam_id", exam.id).neq("status", "in_progress").limit(1e3);
		const ids = [...new Set((attempts ?? []).map((a) => a.student_id))];
		if (ids.length) await db.from("notifications").insert(ids.map((user_id) => ({
			user_id,
			title: "Result published",
			body: `Your ${exam.title} result is ready.`
		})));
	}
	return { ok: true };
});
var getExamEditor_createServerFn_handler = createServerRpc({
	id: "02d78b7d95682fcd01a158e0b3a8da565f72d67260b2a1bd1339cf1770f6d20a",
	name: "getExamEditor",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => getExamEditor.__executeServer(opts));
var getExamEditor = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getExamEditor_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.id);
	const questions = must(await db.from("questions").select("*").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions");
	const { data: keys } = questions.length ? await db.from("question_keys").select("*").in("question_id", questions.map((q) => q.id)) : { data: [] };
	const { data: assigned } = await db.from("exam_assignments").select("student_id").eq("exam_id", exam.id);
	const { data: roleRows } = await db.from("user_roles").select("user_id").eq("role", "student").limit(1e3);
	const studentIds = (roleRows ?? []).map((r) => r.user_id);
	const { data: students } = studentIds.length ? await db.from("profiles").select("id, full_name, email, grade").in("id", studentIds).order("full_name") : { data: [] };
	const { count: attempts } = await db.from("exam_attempts").select("id", {
		count: "exact",
		head: true
	}).eq("exam_id", exam.id);
	return {
		exam,
		attempts: attempts ?? 0,
		questions: questions.map((q) => {
			const k = keys?.find((x) => x.question_id === q.id);
			return {
				id: q.id,
				type: q.type,
				text: q.text,
				options: parseOptions(q.options),
				marks: q.marks,
				topic: q.topic,
				difficulty: q.difficulty,
				correct: k?.correct_answer ?? "",
				explanation: k?.explanation ?? ""
			};
		}),
		assigned: (assigned ?? []).map((a) => a.student_id),
		students: students ?? []
	};
});
var questionSchema = object({
	type: _enum([
		"mcq",
		"true_false",
		"fill_blank",
		"descriptive"
	]),
	text: string().trim().min(5, "The question must be at least 5 characters").max(2e3),
	options: optionsSchema.max(6),
	correct: string().trim().max(3e3),
	explanation: string().trim().max(2e3),
	marks: number().min(.5, "Marks must be at least 0.5").max(100),
	topic: string().trim().max(80),
	difficulty: _enum([
		"easy",
		"medium",
		"hard"
	])
}).superRefine((q, ctx) => {
	if (q.type === "mcq") {
		if (q.options.length < 2) ctx.addIssue({
			code: "custom",
			message: "A multiple-choice question needs at least two options"
		});
		if (!q.options.some((o) => o.key === q.correct)) ctx.addIssue({
			code: "custom",
			message: "Choose which option is correct"
		});
	}
	if (q.type === "true_false" && q.correct !== "true" && q.correct !== "false") ctx.addIssue({
		code: "custom",
		message: "Choose whether the statement is true or false"
	});
	if (q.type === "fill_blank" && !q.correct) ctx.addIssue({
		code: "custom",
		message: "Enter the accepted answer"
	});
});
async function insertQuestions(examId, list) {
	const { data: last } = await db.from("questions").select("position").eq("exam_id", examId).order("position", { ascending: false }).limit(1).maybeSingle();
	let position = (last?.position ?? -1) + 1;
	for (const q of list) {
		const row = must(await db.from("questions").insert({
			exam_id: examId,
			position: position++,
			type: q.type,
			text: q.text,
			options: q.type === "mcq" ? q.options : [],
			marks: q.marks,
			topic: q.topic || "General",
			difficulty: q.difficulty
		}).select("id").single(), "Could not save the question");
		must(await db.from("question_keys").insert({
			question_id: row.id,
			correct_answer: q.correct,
			explanation: q.explanation
		}).select("question_id").single(), "Could not save the answer key");
	}
}
var saveQuestion_createServerFn_handler = createServerRpc({
	id: "9b99a1f9afa4684d58c288dff9d29223eb5501285b7fb343f9bd1005ce5e98b8",
	name: "saveQuestion",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => saveQuestion.__executeServer(opts));
var saveQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	id: string().uuid().optional(),
	question: questionSchema
}).parse(d)).handler(saveQuestion_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.examId);
	const q = data.question;
	if (data.id) {
		must(await db.from("questions").update({
			type: q.type,
			text: q.text,
			options: q.type === "mcq" ? q.options : [],
			marks: q.marks,
			topic: q.topic || "General",
			difficulty: q.difficulty
		}).eq("id", data.id).eq("exam_id", exam.id).select("id").single(), "Could not save the question");
		must(await db.from("question_keys").upsert({
			question_id: data.id,
			correct_answer: q.correct,
			explanation: q.explanation
		}).select("question_id").single(), "Could not save the answer key");
		const { data: attempts } = await db.from("exam_attempts").select("id").eq("exam_id", exam.id).neq("status", "in_progress").limit(1e3);
		for (const a of attempts ?? []) await gradeAttempt(a.id);
	} else await insertQuestions(exam.id, [q]);
	await audit(context.userId, data.id ? "question.updated" : "question.created", "exam", exam.id, { title: exam.title });
	return { ok: true };
});
var addQuestions_createServerFn_handler = createServerRpc({
	id: "316f759d2a07570ec63db5ca90e102dbbc1b397497766ab1b0800a63b27561cc",
	name: "addQuestions",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => addQuestions.__executeServer(opts));
var addQuestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	questions: array(questionSchema).min(1).max(40)
}).parse(d)).handler(addQuestions_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.examId);
	await insertQuestions(exam.id, data.questions);
	await audit(context.userId, "question.bulk_added", "exam", exam.id, {
		title: exam.title,
		count: data.questions.length
	});
	return { added: data.questions.length };
});
var deleteQuestion_createServerFn_handler = createServerRpc({
	id: "94f6861950e2b1d3e9fbfd3d9a726eb69acc5cf27391d1c40e89e997ed14cc2e",
	name: "deleteQuestion",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => deleteQuestion.__executeServer(opts));
var deleteQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	id: string().uuid()
}).parse(d)).handler(deleteQuestion_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.examId);
	const { error } = await db.from("questions").delete().eq("id", data.id).eq("exam_id", exam.id);
	if (error) throw new Error("Could not delete the question.");
	const { data: attempts } = await db.from("exam_attempts").select("id").eq("exam_id", exam.id).neq("status", "in_progress").limit(1e3);
	for (const a of attempts ?? []) await gradeAttempt(a.id);
	await audit(context.userId, "question.deleted", "exam", exam.id, { title: exam.title });
	return { ok: true };
});
var moveQuestion_createServerFn_handler = createServerRpc({
	id: "a9b858a0a159317ab7f18e2e4fa69253dd398417e9e6a0a77bf82f99bd7a6a79",
	name: "moveQuestion",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => moveQuestion.__executeServer(opts));
var moveQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	id: string().uuid(),
	direction: _enum(["up", "down"])
}).parse(d)).handler(moveQuestion_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.examId);
	const list = must(await db.from("questions").select("id").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions").map((q) => q.id);
	const i = list.indexOf(data.id);
	const j = data.direction === "up" ? i - 1 : i + 1;
	const a = list[i];
	const b = list[j];
	if (i < 0 || a === void 0 || b === void 0) return { ok: true };
	list[i] = b;
	list[j] = a;
	for (const [position, id] of list.entries()) await db.from("questions").update({ position }).eq("id", id);
	return { ok: true };
});
var setAssignments_createServerFn_handler = createServerRpc({
	id: "32c1c5d4a9c400562140970216092daa1da9d87667cc4458c3d337772c0417a7",
	name: "setAssignments",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => setAssignments.__executeServer(opts));
var setAssignments = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	assignAll: boolean(),
	studentIds: array(string().uuid()).max(1e3)
}).parse(d)).handler(setAssignments_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.examId);
	if (!data.assignAll && !data.studentIds.length) throw new Error("Choose at least one student, or assign the exam to all students.");
	must(await db.from("exams").update({ assign_all: data.assignAll }).eq("id", exam.id).select("id").single(), "Could not save assignments");
	await db.from("exam_assignments").delete().eq("exam_id", exam.id);
	if (!data.assignAll) {
		const { error } = await db.from("exam_assignments").insert(data.studentIds.map((student_id) => ({
			exam_id: exam.id,
			student_id
		})));
		if (error) throw new Error("Could not save assignments.");
	}
	await audit(context.userId, "exam.assigned", "exam", exam.id, {
		title: exam.title,
		students: data.assignAll ? "all" : data.studentIds.length
	});
	return { ok: true };
});
var getLiveProgress_createServerFn_handler = createServerRpc({
	id: "6accedb3275c506f7578586215c033872984b19cbc94a88a0d9fe55444f2e016",
	name: "getLiveProgress",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => getLiveProgress.__executeServer(opts));
var getLiveProgress = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getLiveProgress_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.id);
	await finalizeExpired({ examId: exam.id });
	const attempts = await allRows((from, to) => db.from("exam_attempts").select("*").eq("exam_id", exam.id).order("started_at", { ascending: false }).order("id").range(from, to));
	const { count: total } = await db.from("questions").select("id", {
		count: "exact",
		head: true
	}).eq("exam_id", exam.id);
	const open = attempts.filter((a) => a.status === "in_progress");
	const answers = open.length ? await allRows((from, to) => db.from("answers").select("id, attempt_id, answer_text").in("attempt_id", open.map((a) => a.id)).order("id").range(from, to)) : [];
	const ids = [...new Set(attempts.map((a) => a.student_id))];
	const { data: students } = ids.length ? await db.from("profiles").select("id, full_name, extra_time_percent").in("id", ids) : { data: [] };
	const now = Date.now();
	return {
		exam: {
			id: exam.id,
			title: exam.title,
			status: exam.status,
			durationMinutes: exam.duration_minutes
		},
		totalQuestions: total ?? 0,
		serverNowMs: now,
		submitted: attempts.filter((a) => a.status !== "in_progress").length,
		live: open.map((a) => {
			const s = students?.find((x) => x.id === a.student_id);
			return {
				id: a.id,
				student: s?.full_name ?? "Student",
				extraTimePercent: s?.extra_time_percent ?? 0,
				startedAt: a.started_at,
				currentQuestion: a.current_position + 1,
				answered: answers.filter((x) => x.attempt_id === a.id && x.answer_text.trim()).length,
				deadlineMs: attemptDeadlineMs(a, exam, now),
				paused: !!a.paused_at,
				extensionMinutes: a.extension_minutes,
				lastSeenSeconds: Math.max(0, Math.round((now - new Date(a.last_seen_at).getTime()) / 1e3))
			};
		})
	};
});
var grantExtension_createServerFn_handler = createServerRpc({
	id: "ccc5d2485aae981bfbfc3d3b449ae368f122c1f57a35f5c78f56be6a26f8a97d",
	name: "grantExtension",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => grantExtension.__executeServer(opts));
var grantExtension = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	minutes: number().int().min(1).max(120)
}).parse(d)).handler(grantExtension_createServerFn_handler, async ({ data, context }) => {
	const { attempt, exam } = await ownedAttempt(context, data.attemptId);
	if (attempt.status !== "in_progress") throw new Error("This attempt has already been submitted.");
	must(await db.from("exam_attempts").update({
		deadline_at: new Date(new Date(attempt.deadline_at).getTime() + data.minutes * 6e4).toISOString(),
		extension_minutes: attempt.extension_minutes + data.minutes
	}).eq("id", attempt.id).eq("status", "in_progress").select("id").single(), "Could not extend the time");
	await audit(context.userId, "attempt.extended", "attempt", attempt.id, {
		exam: exam.title,
		minutes: data.minutes
	});
	await notify(attempt.student_id, "Extra time granted", `You have ${data.minutes} more minutes for ${exam.title}.`);
	return { ok: true };
});
var getExamResults_createServerFn_handler = createServerRpc({
	id: "aa017736272b8d549e433fcfaee8fd0fef5dbec84c2705fc269ea385c50a4b82",
	name: "getExamResults",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => getExamResults.__executeServer(opts));
var getExamResults = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getExamResults_createServerFn_handler, async ({ data, context }) => {
	const exam = await ownedExam(context, data.id);
	await finalizeExpired({ examId: exam.id });
	const attempts = await allRows((from, to) => db.from("exam_attempts").select("*").eq("exam_id", exam.id).neq("status", "in_progress").order("submitted_at", { ascending: false }).order("id").range(from, to));
	const ids = [...new Set(attempts.map((a) => a.student_id))];
	const { data: students } = ids.length ? await db.from("profiles").select("id, full_name, email").in("id", ids) : { data: [] };
	const questions = must(await db.from("questions").select("id, text, type, topic, marks").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions");
	const answers = attempts.length ? await allRows((from, to) => db.from("answers").select("id, attempt_id, question_id, is_correct, answer_text").in("attempt_id", attempts.map((a) => a.id)).order("id").range(from, to)) : [];
	const scored = attempts.filter((a) => a.percentage !== null);
	return {
		exam: {
			id: exam.id,
			title: exam.title,
			subject: exam.subject,
			mode: exam.mode,
			status: exam.status,
			resultsPublished: exam.results_published,
			showResultInstantly: exam.show_result_instantly
		},
		summary: {
			attempts: attempts.length,
			pendingReview: attempts.filter((a) => a.needs_review).length,
			average: scored.length ? Math.round(scored.reduce((s, a) => s + (a.percentage ?? 0), 0) / scored.length * 10) / 10 : 0,
			highest: scored.length ? Math.max(...scored.map((a) => a.percentage ?? 0)) : 0,
			lowest: scored.length ? Math.min(...scored.map((a) => a.percentage ?? 0)) : 0
		},
		attempts: attempts.map((a) => {
			const s = students?.find((x) => x.id === a.student_id);
			return {
				id: a.id,
				student: s?.full_name ?? "Student",
				email: s?.email ?? "",
				status: a.status,
				submittedAt: a.submitted_at,
				score: a.score,
				maxScore: a.max_score,
				percentage: a.percentage,
				needsReview: a.needs_review
			};
		}),
		questions: questions.map((q, i) => {
			const list = answers.filter((x) => x.question_id === q.id && x.answer_text.trim());
			const correct = list.filter((x) => x.is_correct).length;
			return {
				number: i + 1,
				text: q.text,
				type: q.type,
				topic: q.topic,
				answered: list.length,
				correct,
				accuracy: q.type === "descriptive" || !attempts.length ? null : Math.round(correct / attempts.length * 100)
			};
		})
	};
});
var getReview_createServerFn_handler = createServerRpc({
	id: "63b784e0697eeb0d73f595d6b5c19dab439eb0922e9a4fef5d8d98bb3a9ff775",
	name: "getReview",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => getReview.__executeServer(opts));
var getReview = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getReview_createServerFn_handler, async ({ data, context }) => {
	const { attempt, exam } = await ownedAttempt(context, data.id);
	const questions = must(await db.from("questions").select("*").eq("exam_id", exam.id).order("position").order("created_at"), "Could not load questions");
	const { data: keys } = await db.from("question_keys").select("*").in("question_id", questions.map((q) => q.id));
	const { data: answers } = await db.from("answers").select("*").eq("attempt_id", attempt.id);
	const { data: student } = await db.from("profiles").select("full_name, email").eq("id", attempt.student_id).maybeSingle();
	return {
		attempt: {
			id: attempt.id,
			status: attempt.status,
			score: attempt.score,
			maxScore: attempt.max_score,
			percentage: attempt.percentage,
			needsReview: attempt.needs_review,
			submittedAt: attempt.submitted_at
		},
		exam: {
			id: exam.id,
			title: exam.title
		},
		student: student?.full_name ?? "Student",
		items: questions.map((q, i) => {
			const a = answers?.find((x) => x.question_id === q.id);
			const k = keys?.find((x) => x.question_id === q.id);
			return {
				number: i + 1,
				questionId: q.id,
				answerId: a?.id ?? null,
				type: q.type,
				text: q.text,
				options: parseOptions(q.options),
				marks: q.marks,
				correct: k?.correct_answer ?? "",
				answer: a?.answer_text ?? "",
				isCorrect: a?.is_correct ?? null,
				awarded: a?.awarded_marks ?? null,
				reviewed: a?.reviewed ?? false,
				aiSuggested: a?.ai_suggested_marks ?? null,
				aiFeedback: a?.ai_feedback ?? "",
				teacherFeedback: a?.teacher_feedback ?? ""
			};
		})
	};
});
var saveReview_createServerFn_handler = createServerRpc({
	id: "d2c98b0076b286e0660d7ba6140832c77231ab5ee47fe9ab958f5f3a3caf6fbd",
	name: "saveReview",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => saveReview.__executeServer(opts));
var saveReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	answerId: string().uuid(),
	marks: number().min(0).max(100),
	feedback: string().trim().max(2e3)
}).parse(d)).handler(saveReview_createServerFn_handler, async ({ data, context }) => {
	const answer = must(await db.from("answers").select("id, attempt_id, question_id").eq("id", data.answerId).maybeSingle(), "Answer not found");
	const { attempt, exam } = await ownedAttempt(context, answer.attempt_id);
	const q = must(await db.from("questions").select("marks, type").eq("id", answer.question_id).maybeSingle(), "Question not found");
	if (q.type !== "descriptive") throw new Error("Only descriptive answers are marked by hand.");
	if (data.marks > q.marks) throw new Error(`This question carries ${q.marks} marks.`);
	must(await db.from("answers").update({
		awarded_marks: data.marks,
		teacher_feedback: data.feedback,
		reviewed: true
	}).eq("id", answer.id).select("id").single(), "Could not save the review");
	const updated = await gradeAttempt(attempt.id);
	await audit(context.userId, "answer.reviewed", "attempt", attempt.id, {
		exam: exam.title,
		marks: data.marks
	});
	return { needsReview: updated.needs_review };
});
var aiEvaluateAttempt_createServerFn_handler = createServerRpc({
	id: "8256e8fae230cf783553b197d8b3a74d6ae5c5692e332039c2a409637ad0ae5d",
	name: "aiEvaluateAttempt",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => aiEvaluateAttempt.__executeServer(opts));
var aiEvaluateAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(aiEvaluateAttempt_createServerFn_handler, async ({ data, context }) => {
	const { attempt, exam } = await ownedAttempt(context, data.id);
	const questions = must(await db.from("questions").select("id, text, marks").eq("exam_id", exam.id).eq("type", "descriptive"), "Could not load questions");
	if (!questions.length) return { evaluated: 0 };
	const { data: keys } = await db.from("question_keys").select("*").in("question_id", questions.map((q) => q.id));
	const { data: answers } = await db.from("answers").select("*").eq("attempt_id", attempt.id).in("question_id", questions.map((q) => q.id));
	let evaluated = 0;
	for (const a of answers ?? []) {
		if (a.reviewed || !a.answer_text.trim()) continue;
		const q = questions.find((x) => x.id === a.question_id);
		if (!q) continue;
		const k = keys?.find((x) => x.question_id === q.id);
		const result = await aiJson("You assist a teacher marking a school exam answer that a blind student dictated by voice. Ignore spelling, punctuation and speech-recognition slips; mark understanding only. Suggest marks between 0 and the maximum in steps of 0.5, and write two short sentences of constructive feedback addressed to the student.", `Question: ${q.text}\nMaximum marks: ${q.marks}\nModel answer: ${k?.correct_answer ?? "not provided"}\nMarking notes: ${k?.explanation ?? ""}\nStudent answer: ${a.answer_text}`, "evaluation", {
			type: "object",
			properties: {
				marks: { type: "number" },
				feedback: { type: "string" }
			},
			required: ["marks", "feedback"],
			additionalProperties: false
		});
		const marks = Math.min(q.marks, Math.max(0, Math.round(result.marks * 2) / 2));
		await db.from("answers").update({
			ai_suggested_marks: marks,
			ai_feedback: result.feedback
		}).eq("id", a.id);
		evaluated++;
	}
	await audit(context.userId, "answer.ai_evaluated", "attempt", attempt.id, {
		exam: exam.title,
		count: evaluated
	});
	return { evaluated };
});
var getStudentsPerformance_createServerFn_handler = createServerRpc({
	id: "f32a3c7650ce0efc1e4ce0247ed95f55e648cb50575fe7ad8feecbc4fae1e561",
	name: "getStudentsPerformance",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => getStudentsPerformance.__executeServer(opts));
var getStudentsPerformance = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getStudentsPerformance_createServerFn_handler, async ({ context }) => {
	const ids = (await examScope(context)).map((e) => e.id);
	if (!ids.length) return { students: [] };
	const attempts = await allRows((from, to) => db.from("exam_attempts").select("id, exam_id, student_id, percentage, status, submitted_at").in("exam_id", ids).neq("status", "in_progress").order("submitted_at", { ascending: false }).order("id").range(from, to));
	const studentIds = [...new Set(attempts.map((a) => a.student_id))];
	const { data: students } = studentIds.length ? await db.from("profiles").select("id, full_name, email, grade, extra_time_percent").in("id", studentIds) : { data: [] };
	return { students: (students ?? []).map((s) => {
		const mine = attempts.filter((a) => a.student_id === s.id && a.percentage !== null);
		const avg = mine.length ? Math.round(mine.reduce((t, a) => t + (a.percentage ?? 0), 0) / mine.length * 10) / 10 : 0;
		return {
			id: s.id,
			name: s.full_name,
			email: s.email,
			grade: s.grade,
			extraTimePercent: s.extra_time_percent,
			attempts: mine.length,
			average: avg,
			best: mine.length ? Math.max(...mine.map((a) => a.percentage ?? 0)) : 0,
			lastAt: mine[0]?.submitted_at ?? null
		};
	}).sort((a, b) => b.average - a.average) };
});
var getStudentDetail_createServerFn_handler = createServerRpc({
	id: "4a0398e0bed6b346a525c51139adbf48ab0c05848d0a570cec64fc6e600a8b8f",
	name: "getStudentDetail",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => getStudentDetail.__executeServer(opts));
var getStudentDetail = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(getStudentDetail_createServerFn_handler, async ({ data, context }) => {
	const exams = await examScope(context);
	const analytics = await studentAnalytics(data.id, {
		studentView: false,
		examIds: exams.map((e) => e.id)
	});
	const { data: student } = await db.from("profiles").select("full_name").eq("id", data.id).maybeSingle();
	return {
		name: student?.full_name ?? "Student",
		analytics
	};
});
var generatedSchema = {
	type: "object",
	properties: { questions: {
		type: "array",
		items: {
			type: "object",
			properties: {
				type: {
					type: "string",
					enum: [
						"mcq",
						"true_false",
						"fill_blank",
						"descriptive"
					]
				},
				text: { type: "string" },
				options: {
					type: "array",
					items: { type: "string" }
				},
				correct: { type: "string" },
				explanation: { type: "string" },
				marks: { type: "number" },
				topic: { type: "string" },
				difficulty: {
					type: "string",
					enum: [
						"easy",
						"medium",
						"hard"
					]
				}
			},
			required: [
				"type",
				"text",
				"options",
				"correct",
				"explanation",
				"marks",
				"topic",
				"difficulty"
			],
			additionalProperties: false
		}
	} },
	required: ["questions"],
	additionalProperties: false
};
var AUTHORING_RULES = "Questions are read aloud to blind students by a screen voice, so never rely on pictures, diagrams, tables, colours or layout, and write symbols as words where a voice would stumble. For mcq give exactly four options and set correct to the letter A, B, C or D. For true_false leave options empty and set correct to true or false. For fill_blank write the gap as ______, leave options empty and set correct to the accepted answer, with alternatives separated by a vertical bar. For descriptive leave options empty and set correct to a short model answer. Always give a one-sentence explanation, a short topic name and a difficulty.";
function cleanGenerated(result) {
	return result.questions.map((q) => {
		const letters = [
			"A",
			"B",
			"C",
			"D",
			"E",
			"F"
		];
		const options = q.type === "mcq" ? q.options.slice(0, 6).map((text, i) => ({
			key: letters[i] ?? "A",
			text: text.replace(/^[A-F][.)]\s*/, "")
		})) : [];
		let correct = q.correct.trim();
		if (q.type === "mcq") correct = correct.charAt(0).toUpperCase();
		if (q.type === "true_false") correct = correct.toLowerCase().startsWith("t") ? "true" : "false";
		return {
			type: q.type,
			text: q.text.trim(),
			options,
			correct,
			explanation: q.explanation.trim(),
			marks: Math.min(20, Math.max(1, Math.round(q.marks))),
			topic: q.topic.trim().slice(0, 80) || "General",
			difficulty: q.difficulty
		};
	}).filter((q) => q.text.length >= 5 && (q.type !== "mcq" || q.options.length >= 2 && q.options.some((o) => o.key === q.correct)));
}
var generateQuestions_createServerFn_handler = createServerRpc({
	id: "94ede860b8b237291e9135f2fcfed5b0f7f3a3c1ea5680add295fade36ee87e7",
	name: "generateQuestions",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => generateQuestions.__executeServer(opts));
var generateQuestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	subject: string().trim().min(2).max(80),
	topic: string().trim().min(2, "Describe the topic").max(300),
	count: number().int().min(1).max(15),
	difficulty: _enum([
		"easy",
		"medium",
		"hard",
		"mixed"
	]),
	types: array(_enum([
		"mcq",
		"true_false",
		"fill_blank",
		"descriptive"
	])).min(1)
}).parse(d)).handler(generateQuestions_createServerFn_handler, async ({ data, context }) => {
	await staff(context);
	const result = await aiJson(`You write exam questions for school students. ${AUTHORING_RULES}`, `Write ${data.count} questions for the subject "${data.subject}" on: ${data.topic}. Difficulty: ${data.difficulty}. Use only these question types, mixed evenly: ${data.types.join(", ")}.`, "question_set", generatedSchema);
	await audit(context.userId, "ai.questions_generated", "ai", "", {
		subject: data.subject,
		count: data.count
	});
	return { questions: cleanGenerated(result) };
});
var importQuestionPaper_createServerFn_handler = createServerRpc({
	id: "e3ba7441394523670278a92d4bb7a175dbd2e72a469ebcbe4940ff4f4fd2fe56",
	name: "importQuestionPaper",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => importQuestionPaper.__executeServer(opts));
var importQuestionPaper = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ text: string().trim().min(20, "The question paper is empty or too short").max(2e4, "The question paper is too long. Upload at most about 20,000 characters at a time.") }).parse(d)).handler(importQuestionPaper_createServerFn_handler, async ({ data, context }) => {
	await staff(context);
	const result = await aiJson(`You convert a teacher's question paper into structured questions. Keep the teacher's wording and marks. Do not invent questions that are not in the paper. If the paper gives no answer, work out the correct answer yourself. ${AUTHORING_RULES}`, data.text, "question_set", generatedSchema);
	await audit(context.userId, "ai.paper_imported", "ai", "", { count: result.questions.length });
	return { questions: cleanGenerated(result) };
});
var categorizeQuestion_createServerFn_handler = createServerRpc({
	id: "ff5a375e8bd7c0cdceb8ecec3d7eeea0d0ac43d2c087e860380461b752b89dc9",
	name: "categorizeQuestion",
	filename: "src/lib/teacher.functions.ts"
}, (opts) => categorizeQuestion.__executeServer(opts));
var categorizeQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	subject: string().trim().max(80),
	text: string().trim().min(5).max(2e3)
}).parse(d)).handler(categorizeQuestion_createServerFn_handler, async ({ data, context }) => {
	await staff(context);
	return aiJson("Classify a school exam question. Give a topic name of one to three words and a difficulty of easy, medium or hard.", `Subject: ${data.subject || "General"}\nQuestion: ${data.text}`, "category", {
		type: "object",
		properties: {
			topic: { type: "string" },
			difficulty: {
				type: "string",
				enum: [
					"easy",
					"medium",
					"hard"
				]
			}
		},
		required: ["topic", "difficulty"],
		additionalProperties: false
	});
});
//#endregion
export { addQuestions_createServerFn_handler, aiEvaluateAttempt_createServerFn_handler, categorizeQuestion_createServerFn_handler, deleteExam_createServerFn_handler, deleteQuestion_createServerFn_handler, generateQuestions_createServerFn_handler, getExamEditor_createServerFn_handler, getExamResults_createServerFn_handler, getLiveProgress_createServerFn_handler, getReview_createServerFn_handler, getStudentDetail_createServerFn_handler, getStudentsPerformance_createServerFn_handler, getTeacherDashboard_createServerFn_handler, grantExtension_createServerFn_handler, importQuestionPaper_createServerFn_handler, moveQuestion_createServerFn_handler, publishResults_createServerFn_handler, saveExam_createServerFn_handler, saveQuestion_createServerFn_handler, saveReview_createServerFn_handler, setAssignments_createServerFn_handler, setExamStatus_createServerFn_handler };
