import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { At as Award, Nt as ArrowRight, at as FileQuestionMark, pt as Clock } from "../_libs/lucide-react.mjs";
import { m as StatusBadge, n as Card, r as CardContent, t as Button } from "./ui-bits-DzUZPA8w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/exam-card-Bj-dgvrR.js
var import_jsx_runtime = require_jsx_runtime();
function ExamCard({ exam, number }) {
	const headingId = `exam-${exam.id}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "shadow-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex h-full flex-col gap-4 p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							status: exam.mode,
							label: exam.mode === "practice" ? "Practice" : "Exam"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: exam.state }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-auto text-sm font-semibold text-muted-foreground",
							children: exam.subject
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
						id: headingId,
						className: "text-xl font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "sr-only",
							children: [
								"Number ",
								number,
								": "
							]
						}), exam.title]
					}),
					exam.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-muted-foreground",
						children: exam.description
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: ["Set by ", exam.teacher]
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "flex flex-wrap gap-x-5 gap-y-1 text-base font-medium",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
									"aria-hidden": "true",
									className: "size-4 text-primary"
								}),
								exam.durationMinutes,
								" minutes"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileQuestionMark, {
									"aria-hidden": "true",
									className: "size-4 text-primary"
								}),
								exam.questionCount,
								" questions"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Award, {
									"aria-hidden": "true",
									className: "size-4 text-primary"
								}),
								exam.totalMarks,
								" marks"
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto flex flex-wrap gap-2",
					children: [
						exam.state === "in_progress" && exam.openAttemptId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/attempt/$attemptId",
								params: { attemptId: exam.openAttemptId },
								"aria-describedby": headingId,
								children: ["Continue exam ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { "aria-hidden": "true" })]
							})
						}),
						(exam.state === "available" || exam.state === "upcoming") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/exams/$examId",
								params: { examId: exam.id },
								"aria-describedby": headingId,
								children: [
									exam.state === "upcoming" ? "View details" : exam.mode === "practice" ? "Open practice set" : "Open exam",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { "aria-hidden": "true" })
								]
							})
						}),
						exam.lastAttemptId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/results/$attemptId",
								params: { attemptId: exam.lastAttemptId },
								"aria-describedby": headingId,
								children: ["View result", exam.lastPercentage !== null ? ` (${exam.lastPercentage}%)` : ""]
							})
						}),
						exam.state === "closed" && !exam.lastAttemptId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "This exam is closed."
						})
					]
				})
			]
		})
	});
}
//#endregion
export { ExamCard as t };
