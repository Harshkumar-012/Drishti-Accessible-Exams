import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwZA9Nsm.mjs";
import { a as object, i as number, o as string, r as boolean } from "../_libs/zod.mjs";
import { n as queryOptions } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/queries-C338C8g7.js
var idInput = (d) => object({ id: string().uuid() }).parse(d);
var getStudentHome = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("87cba61027f932d4de1a8bf861254a22a6959aa704ebdb70233f8cc66d324712"));
var getExamIntro = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("18071a172d4a978b3f7d9ee029f4e1f542d36d3f9cb3d9825d7e3dc6b8fb9358"));
var startAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("f153f931711e87260993e2b887f4c3d628147f66b64cad61528736de26bf91dc"));
var getAttemptSession = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("f67045d2c7d4c2e56c08d4be585ddbe11bf211a088338d85df8a67931263d258"));
var saveAnswer = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	questionId: string().uuid(),
	text: string().max(6e3),
	bookmarked: boolean()
}).parse(d)).handler(createSsrRpc("affc057fa4d8787a044570f09e8aa8109c81196351768b509090242e7b9acfb2"));
var syncAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	position: number().int().min(0).max(1e3)
}).parse(d)).handler(createSsrRpc("d08c997d78fac5cccccb8f48f7130ce0ac7e3231597b1985d9d31564ac61a3fa"));
var setAttemptPaused = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	paused: boolean()
}).parse(d)).handler(createSsrRpc("5e825a10cd414e85332cb1ef895790c7642bc094f2fe257838be2889e26866de"));
var submitAttempt = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	auto: boolean()
}).parse(d)).handler(createSsrRpc("bbbcf35bbc3e6cf6b9cd369c06816fc1133eba3ece951161e15fd46382b40cb8"));
var getResult = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("7d60e97e5213561dddb144ea2e64fc275d944d873be1e4d11e9aebd9f8d1fd05"));
var getHistory = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("a80891c786eac0d9d86f471e12d3b7099b4a4b4b6daacee7274ecc84f7386b42"));
var explainQuestion = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	attemptId: string().uuid(),
	questionId: string().uuid(),
	answer: string().max(2e3)
}).parse(d)).handler(createSsrRpc("97bb74955fff536609b5bce6fa8f76e4b462b075a42ca1995e63b47bea459caa"));
var getRecommendations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("ce7a33299b065157fd297e80b25f5fc50a5b2253b115c8e9de108689f2382ae5"));
var studentHomeQuery = queryOptions({
	queryKey: ["student", "home"],
	queryFn: () => getStudentHome()
});
var examIntroQuery = (id) => queryOptions({
	queryKey: [
		"student",
		"exam",
		id
	],
	queryFn: () => getExamIntro({ data: { id } })
});
var attemptQuery = (id) => queryOptions({
	queryKey: [
		"student",
		"attempt",
		id
	],
	queryFn: () => getAttemptSession({ data: { id } }),
	staleTime: 0,
	gcTime: 0
});
var resultQuery = (id) => queryOptions({
	queryKey: [
		"student",
		"result",
		id
	],
	queryFn: () => getResult({ data: { id } })
});
var historyQuery = queryOptions({
	queryKey: ["student", "history"],
	queryFn: () => getHistory()
});
//#endregion
export { historyQuery as a, setAttemptPaused as c, submitAttempt as d, syncAttempt as f, getRecommendations as i, startAttempt as l, examIntroQuery as n, resultQuery as o, explainQuestion as r, saveAnswer as s, attemptQuery as t, studentHomeQuery as u };
