import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, Pt as ArrowLeft, _t as CircleX, bt as CircleCheck, m as Sparkles } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, m as StatusBadge, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { b as saveReview, n as aiEvaluateAttempt } from "./teacher.functions-BitVZgCN.mjs";
import { o as reviewQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { i as TextField, r as TextAreaField } from "./form-field-DS06P0Sd.mjs";
import { t as Route } from "./teacher.review._attemptId-B21LLqDm.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.review._attemptId-CR6faUWe.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ReviewPage() {
	const { attemptId } = Route.useParams();
	const { data } = useSuspenseQuery(reviewQuery(attemptId));
	const queryClient = useQueryClient();
	const evaluate = useServerFn(aiEvaluateAttempt);
	const refresh = () => queryClient.invalidateQueries({ queryKey: ["teacher"] });
	const ai = useMutation({
		mutationFn: () => evaluate({ data: { id: attemptId } }),
		onSuccess: async (r) => {
			await refresh();
			toast.success(r.evaluated ? `AI suggested marks for ${r.evaluated} ${r.evaluated === 1 ? "answer" : "answers"}. Check each one before saving.` : "There are no unreviewed written answers.");
		},
		onError: (e) => toast.error(errorMessage(e, "AI suggestions are not available right now."))
	});
	const pending = data.items.filter((i) => i.type === "descriptive" && i.answerId && !i.reviewed).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "link",
			className: "mb-2 px-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/teacher/exams/$examId/results",
				params: { examId: data.exam.id },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { "aria-hidden": "true" }),
					" Results for ",
					data.exam.title
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: `Answers of ${data.student}`,
			description: `Submitted ${formatDate(data.attempt.submittedAt, true)} · ${data.attempt.score} / ${data.attempt.maxScore} (${data.attempt.percentage}%)`,
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: data.attempt.needsReview ? "submitted" : "graded" }), pending > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "secondary",
				disabled: ai.isPending,
				onClick: () => ai.mutate(),
				children: [ai.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					"aria-hidden": "true",
					className: "animate-spin"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { "aria-hidden": "true" }), ai.isPending ? "Evaluating…" : `Suggest marks with AI (${pending})`]
			})] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "space-y-4",
			children: data.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-sm font-semibold",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-accent px-3 py-1 text-accent-foreground",
								children: ["Question ", item.number]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-muted px-3 py-1",
								children: [item.marks, " marks"]
							}),
							item.isCorrect === true && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 rounded-full bg-success px-3 py-1 text-success-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
									"aria-hidden": "true",
									className: "size-4"
								}), " Correct"]
							}),
							item.isCorrect === false && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-destructive-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleX, {
									"aria-hidden": "true",
									className: "size-4"
								}), " Incorrect"]
							}),
							item.type !== "descriptive" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "ml-auto",
								children: [item.awarded ?? 0, " marks awarded"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-lg font-semibold",
						children: item.text
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
						className: "mt-3 space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "font-semibold",
							children: "Student's answer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "whitespace-pre-line rounded-xl bg-muted p-3 text-lg",
							children: item.answer ? item.type === "mcq" ? `${item.answer}. ${item.options.find((o) => o.key === item.answer)?.text ?? ""}` : item.answer : "No answer"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "font-semibold",
							children: item.type === "descriptive" ? "Model answer" : "Correct answer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "text-muted-foreground",
							children: item.type === "mcq" ? `${item.correct}. ${item.options.find((o) => o.key === item.correct)?.text ?? ""}` : item.correct || "—"
						})] })]
					}),
					item.type === "descriptive" && item.answerId && item.answer.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReviewForm, {
						item,
						answerId: item.answerId,
						onSaved: refresh
					}, `${item.answerId}-${item.aiSuggested}-${item.reviewed}`),
					item.type === "descriptive" && !item.answer.trim() && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 font-semibold",
						children: "Not answered: 0 marks."
					})
				]
			}, item.questionId))
		})
	] });
}
function ReviewForm({ item, answerId, onSaved }) {
	const save = useServerFn(saveReview);
	const [marks, setMarks] = (0, import_react.useState)(String(item.reviewed ? item.awarded ?? 0 : item.aiSuggested ?? ""));
	const [feedback, setFeedback] = (0, import_react.useState)(item.reviewed ? item.teacherFeedback : item.teacherFeedback || item.aiFeedback);
	const [error, setError] = (0, import_react.useState)("");
	const mutation = useMutation({
		mutationFn: (m) => save({ data: {
			answerId,
			marks: m,
			feedback
		} }),
		onSuccess: async (r) => {
			await onSaved();
			toast.success(r.needsReview ? "Marks saved" : "Marks saved. This attempt is fully marked.");
		},
		onError: (e) => toast.error(errorMessage(e, "The marks could not be saved."))
	});
	const submit = () => {
		const m = Number(marks);
		if (marks === "" || Number.isNaN(m) || m < 0 || m > item.marks) {
			setError(`Enter marks between 0 and ${item.marks}`);
			return;
		}
		setError("");
		mutation.mutate(m);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-4 rounded-xl border border-border p-4",
		children: [
			item.aiSuggested !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-3 rounded-lg bg-secondary p-3 text-secondary-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-bold",
						children: [
							"AI suggestion: ",
							item.aiSuggested,
							" of ",
							item.marks,
							" marks."
						]
					}),
					" ",
					item.aiFeedback,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: "You decide the final mark."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-[10rem_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: `Marks (out of ${item.marks})`,
					type: "number",
					inputMode: "decimal",
					min: 0,
					max: item.marks,
					step: .5,
					value: marks,
					onChange: (e) => setMarks(e.target.value),
					error
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
					label: "Feedback for the student",
					rows: 2,
					value: feedback,
					onChange: (e) => setFeedback(e.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				className: "mt-3",
				disabled: mutation.isPending,
				onClick: submit,
				children: [mutation.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					"aria-hidden": "true",
					className: "animate-spin"
				}), item.reviewed ? "Update marks" : "Save marks"]
			}),
			item.reviewed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ml-3 font-semibold text-success",
				children: "Reviewed"
			})
		]
	});
}
//#endregion
export { ReviewPage as component };
