import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwZA9Nsm.mjs";
import { a as object, i as number, n as array, o as string, r as boolean, t as _enum } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.functions-BitVZgCN.js
var idInput = (d) => object({ id: string().uuid() }).parse(d);
var optionsSchema = array(object({
	key: string().min(1).max(2),
	text: string().trim().min(1).max(500)
}));
/** Teachers manage their own exams; administrators may manage any exam. */
var getTeacherDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("c27e70706e446145ef2283a430b560796c9aa9a87820dc181dbeaf8b31ec93d7"));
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
var saveExam = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => examSchema.parse(d)).handler(createSsrRpc("0054f98eca9925579b81382599cd1720c34967f70a8daf1472e2e54a0b77baa6"));
var deleteExam = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("6178df1ed6787d81eed4536a84001c2dba1758815ac01e1140ab4232a9b9dd9a"));
var setExamStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	status: _enum([
		"draft",
		"published",
		"closed"
	])
}).parse(d)).handler(createSsrRpc("a9cba8988eee00e2f0cfd7e95f11bb256f54b5ab42db7854f0ca03b9385474e1"));
var publishResults = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	published: boolean()
}).parse(d)).handler(createSsrRpc("f419dc238cdbb7639fccf41ecac2a2c78cc16bd16525b3853d94d1875ad8d1df"));
var getExamEditor = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("02d78b7d95682fcd01a158e0b3a8da565f72d67260b2a1bd1339cf1770f6d20a"));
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
var saveQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	id: string().uuid().optional(),
	question: questionSchema
}).parse(d)).handler(createSsrRpc("9b99a1f9afa4684d58c288dff9d29223eb5501285b7fb343f9bd1005ce5e98b8"));
var addQuestions = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	questions: array(questionSchema).min(1).max(40)
}).parse(d)).handler(createSsrRpc("316f759d2a07570ec63db5ca90e102dbbc1b397497766ab1b0800a63b27561cc"));
var deleteQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	id: string().uuid()
}).parse(d)).handler(createSsrRpc("94f6861950e2b1d3e9fbfd3d9a726eb69acc5cf27391d1c40e89e997ed14cc2e"));
var moveQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	id: string().uuid(),
	direction: _enum(["up", "down"])
}).parse(d)).handler(createSsrRpc("a9b858a0a159317ab7f18e2e4fa69253dd398417e9e6a0a77bf82f99bd7a6a79"));
var setAssignments = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	assignAll: boolean(),
	studentIds: array(string().uuid()).max(1e3)
}).parse(d)).handler(createSsrRpc("32c1c5d4a9c400562140970216092daa1da9d87667cc4458c3d337772c0417a7"));
var getLiveProgress = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("6accedb3275c506f7578586215c033872984b19cbc94a88a0d9fe55444f2e016"));
var grantExtension = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	minutes: number().int().min(1).max(120)
}).parse(d)).handler(createSsrRpc("ccc5d2485aae981bfbfc3d3b449ae368f122c1f57a35f5c78f56be6a26f8a97d"));
var getExamResults = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("aa017736272b8d549e433fcfaee8fd0fef5dbec84c2705fc269ea385c50a4b82"));
var getReview = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("63b784e0697eeb0d73f595d6b5c19dab439eb0922e9a4fef5d8d98bb3a9ff775"));
var saveReview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	answerId: string().uuid(),
	marks: number().min(0).max(100),
	feedback: string().trim().max(2e3)
}).parse(d)).handler(createSsrRpc("d2c98b0076b286e0660d7ba6140832c77231ab5ee47fe9ab958f5f3a3caf6fbd"));
/** AI suggests marks for unreviewed descriptive answers. The teacher still decides the final mark. */
var aiEvaluateAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("8256e8fae230cf783553b197d8b3a74d6ae5c5692e332039c2a409637ad0ae5d"));
var getStudentsPerformance = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("f32a3c7650ce0efc1e4ce0247ed95f55e648cb50575fe7ad8feecbc4fae1e561"));
var getStudentDetail = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("4a0398e0bed6b346a525c51139adbf48ab0c05848d0a570cec64fc6e600a8b8f"));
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
}).parse(d)).handler(createSsrRpc("94ede860b8b237291e9135f2fcfed5b0f7f3a3c1ea5680add295fade36ee87e7"));
var importQuestionPaper = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ text: string().trim().min(20, "The question paper is empty or too short").max(2e4, "The question paper is too long. Upload at most about 20,000 characters at a time.") }).parse(d)).handler(createSsrRpc("e3ba7441394523670278a92d4bb7a175dbd2e72a469ebcbe4940ff4f4fd2fe56"));
var categorizeQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	subject: string().trim().max(80),
	text: string().trim().min(5).max(2e3)
}).parse(d)).handler(createSsrRpc("ff5a375e8bd7c0cdceb8ecec3d7eeea0d0ac43d2c087e860380461b752b89dc9"));
//#endregion
export { setExamStatus as S, publishResults as _, deleteQuestion as a, saveReview as b, getExamResults as c, getStudentDetail as d, getStudentsPerformance as f, moveQuestion as g, importQuestionPaper as h, deleteExam as i, getLiveProgress as l, grantExtension as m, aiEvaluateAttempt as n, generateQuestions as o, getTeacherDashboard as p, categorizeQuestion as r, getExamEditor as s, addQuestions as t, getReview as u, saveExam as v, setAssignments as x, saveQuestion as y };
