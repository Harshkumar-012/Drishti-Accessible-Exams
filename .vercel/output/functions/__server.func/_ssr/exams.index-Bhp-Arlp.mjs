import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { mt as ClipboardList } from "../_libs/lucide-react.mjs";
import { o as EmptyState, u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { f as usePageSummary, h as wordsToNumber, m as useVoiceHandler, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { u as studentHomeQuery } from "./queries-C338C8g7.mjs";
import { t as ExamCard } from "./exam-card-Bj-dgvrR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/exams.index-Bhp-Arlp.js
var import_jsx_runtime = require_jsx_runtime();
function ExamsPage() {
	const { data } = useSuspenseQuery(studentHomeQuery);
	const navigate = useNavigate();
	const { speak } = useVoice();
	const active = data.exams.filter((e) => e.state === "in_progress" || e.state === "available" || e.state === "upcoming");
	const past = data.exams.filter((e) => e.state === "completed" || e.state === "closed");
	usePageSummary(active.length ? `Exams page. ${active.length} open: ${active.map((e, i) => `Number ${i + 1}, ${e.title}, ${e.mode === "practice" ? "practice set" : "exam"}, ${e.durationMinutes} minutes, ${e.questionCount} questions`).join(". ")}. Say start exam number 1 to open the first one.` : "Exams page. There are no open exams right now.");
	useVoiceHandler((command, heard) => {
		if (command.type !== "start" && command.type !== "goto") return false;
		const byTitle = active.find((e) => heard.toLowerCase().includes(e.title.toLowerCase().split(/[–-]/)[0]?.trim() ?? "~"));
		const n = command.type === "goto" ? command.number : wordsToNumber(heard.replace(/start|begin|exam|test|number/gi, " ")) ?? 1;
		const exam = byTitle ?? active[n - 1];
		if (!exam) {
			speak(`There is no exam number ${n}.`);
			return true;
		}
		if (exam.state === "in_progress" && exam.openAttemptId) navigate({
			to: "/attempt/$attemptId",
			params: { attemptId: exam.openAttemptId }
		});
		else navigate({
			to: "/exams/$examId",
			params: { examId: exam.id }
		});
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Exams",
			description: "Everything assigned to you. Say “start exam number 1”, or press Tab to reach an exam and Enter to open it."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "open-heading",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "open-heading",
				className: "mb-4 text-2xl font-bold",
				children: [
					"Open now (",
					active.length,
					")"
				]
			}), active.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: active.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamCard, {
					exam: e,
					number: i + 1
				}, e.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: ClipboardList,
				title: "No open exams",
				description: "New exams and practice sets appear here as soon as your teacher publishes them."
			})]
		}),
		past.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "past-heading",
			className: "mt-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				id: "past-heading",
				className: "mb-4 text-2xl font-bold",
				children: [
					"Completed and closed (",
					past.length,
					")"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: past.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamCard, {
					exam: e,
					number: active.length + i + 1
				}, e.id))
			})]
		})
	] });
}
//#endregion
export { ExamsPage as component };
