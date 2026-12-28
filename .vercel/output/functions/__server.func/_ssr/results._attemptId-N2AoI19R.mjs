import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Pt as ArrowLeft, _t as CircleX, bt as CircleCheck, n as Volume2, ut as Download, yt as CircleDashed } from "../_libs/lucide-react.mjs";
import { t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { r as QUESTION_TYPE_LABEL } from "./prefs-provider-WcR2B4zf.mjs";
import { f as usePageSummary, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { r as useMe } from "./use-me-CGYLwQp1.mjs";
import { t as downloadText } from "./download-BwUWV7AX.mjs";
import { n as gradeLabel } from "./scoring-CzZzEaKf.mjs";
import { o as resultQuery } from "./queries-C338C8g7.mjs";
import { t as Route } from "./results._attemptId-B83XDkk9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/results._attemptId-N2AoI19R.js
var import_jsx_runtime = require_jsx_runtime();
function ResultPage() {
	const { attemptId } = Route.useParams();
	const { data } = useSuspenseQuery(resultQuery(attemptId));
	const me = useMe();
	const { speak } = useVoice();
	if (!data.ready) return null;
	const answerText = (item, value) => {
		if (!value) return "No answer";
		if (item.type === "mcq") return `${value}. ${item.options.find((o) => o.key === value)?.text ?? ""}`;
		if (item.type === "true_false") return value === "true" ? "True" : "False";
		return value.split("|")[0] ?? value;
	};
	const correctCount = data.items.filter((i) => i.isCorrect).length;
	const headline = data.visible ? `${data.exam.title}. You scored ${data.score} out of ${data.maxScore}, ${data.percentage} percent. ${gradeLabel(data.percentage ?? 0)}. ${correctCount} objective answers were correct.${data.needsReview ? " Some written answers are still being reviewed." : ""}` : `${data.exam.title}. You answered ${data.answered} of ${data.total} questions. Marks will be shown after your teacher publishes the result.`;
	const full = headline + " " + data.items.map((item, i) => data.visible ? `Question ${i + 1}. ${item.text} Your answer: ${answerText(item, item.answer)}. ${item.isCorrect === true ? "Correct." : item.isCorrect === false ? `Incorrect. The correct answer is ${answerText(item, item.correct)}.` : item.type === "descriptive" ? item.reviewed ? `Awarded ${item.awarded} of ${item.marks} marks. ${item.teacherFeedback}` : "Waiting for review." : "Not answered."}` : `Question ${i + 1}. ${item.text} Your answer: ${answerText(item, item.answer)}.`).join(" ");
	usePageSummary(`${headline} Press the Read full result button to hear every question.`);
	const report = () => {
		const lines = [
			"DRISHTI – AI Accessible Exam Portal",
			"RESULT REPORT",
			"",
			`Student: ${me.profile.full_name}`,
			`Exam: ${data.exam.title} (${data.exam.subject})`,
			`Submitted: ${formatDate(data.submittedAt, true)}`,
			data.visible ? `Score: ${data.score} / ${data.maxScore} (${data.percentage}%) – ${gradeLabel(data.percentage ?? 0)}` : "Score: not published yet",
			data.needsReview ? "Note: written answers are still being reviewed." : "",
			"",
			...data.items.flatMap((item, i) => [
				`Question ${i + 1} [${QUESTION_TYPE_LABEL[item.type] ?? item.type}, ${item.marks} marks, ${item.topic}]`,
				item.text,
				`Your answer: ${answerText(item, item.answer)}`,
				...data.visible ? [
					item.type === "descriptive" ? `Marks: ${item.reviewed ? item.awarded : "pending review"}` : `Result: ${item.isCorrect === true ? "Correct" : item.isCorrect === false ? "Incorrect" : "Not answered"} (${item.awarded ?? 0} marks)`,
					item.correct && item.type !== "descriptive" ? `Correct answer: ${answerText(item, item.correct)}` : "",
					item.teacherFeedback ? `Teacher feedback: ${item.teacherFeedback}` : ""
				].filter(Boolean) : [],
				""
			])
		];
		downloadText(`drishti-result-${data.exam.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`, lines.join("\n"));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "link",
			className: "mb-2 px-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/results",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { "aria-hidden": "true" }), " All results"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: `${data.exam.subject} · ${data.exam.mode === "practice" ? "practice set" : "exam"}`,
			title: data.exam.title,
			description: `Submitted ${formatDate(data.submittedAt, true)}`,
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				onClick: () => void speak(full, { force: true }),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { "aria-hidden": "true" }), " Read full result"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				onClick: report,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { "aria-hidden": "true" }), " Download report"]
			})] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			"aria-label": "Score",
			className: "rounded-3xl bg-hero p-6 text-navy-foreground sm:p-8",
			children: data.visible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-x-10 gap-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold uppercase tracking-widest",
						children: "Score"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-display text-5xl font-extrabold",
						children: [data.score, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-2xl font-bold",
							children: [" / ", data.maxScore]
						})]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold uppercase tracking-widest",
						children: "Percentage"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-display text-5xl font-extrabold",
						children: [data.percentage, "%"]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xl font-semibold",
						children: [gradeLabel(data.percentage ?? 0), data.needsReview && " · written answers under review"]
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xl font-semibold",
				children: [
					"Marks will appear here after your teacher publishes the result. You answered ",
					data.answered,
					" of ",
					data.total,
					" questions."
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "mb-4 mt-8 text-2xl font-bold",
			children: "Question by question"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "space-y-4",
			children: data.items.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-sm font-semibold",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-muted px-3 py-1",
								children: ["Question ", i + 1]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-muted px-3 py-1",
								children: item.topic
							}),
							data.visible && item.isCorrect === true && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 rounded-full bg-success px-3 py-1 text-success-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
									"aria-hidden": "true",
									className: "size-4"
								}), " Correct"]
							}),
							data.visible && item.isCorrect === false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-destructive-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
									"aria-hidden": "true",
									className: "size-4"
								}), " Incorrect"]
							}),
							data.visible && item.type === "descriptive" && !item.reviewed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 rounded-full bg-warning px-3 py-1 text-warning-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleDashed, {
									"aria-hidden": "true",
									className: "size-4"
								}), " Under review"]
							}),
							data.visible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-auto",
								children: [
									item.awarded ?? "—",
									" / ",
									item.marks,
									" marks"
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-lg font-semibold",
						children: item.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-3 grid gap-2 text-base",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "inline font-semibold",
								children: "Your answer: "
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "inline whitespace-pre-line",
								children: answerText(item, item.answer)
							})] }),
							data.visible && item.type !== "descriptive" && item.correct && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "inline font-semibold",
								children: "Correct answer: "
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "inline",
								children: answerText(item, item.correct)
							})] }),
							data.visible && item.explanation && item.type !== "descriptive" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "inline font-semibold",
								children: "Why: "
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "inline text-muted-foreground",
								children: item.explanation
							})] }),
							data.visible && item.teacherFeedback && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "inline font-semibold",
								children: "Teacher feedback: "
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "inline",
								children: item.teacherFeedback
							})] })
						]
					})
				]
			}, item.id))
		})
	] });
}
//#endregion
export { ResultPage as component };
