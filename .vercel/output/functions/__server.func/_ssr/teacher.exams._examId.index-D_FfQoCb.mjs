import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { A as Pencil, D as Plus, Et as ChartColumn, Ft as ArrowDown, It as Activity, K as LoaderCircle, Mt as ArrowUp, Pt as ArrowLeft, Tt as Check, at as FileQuestionMark, it as FileUp, l as Trash2, m as Sparkles, v as Send } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, g as cn, m as StatusBadge, o as EmptyState, s as FieldError, t as Button, u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { r as QUESTION_TYPE_LABEL } from "./prefs-provider-WcR2B4zf.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as Label, t as Input } from "./label-CAwhmD-q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as CheckboxIndicator, t as Checkbox$1 } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { S as setExamStatus, a as deleteQuestion, g as moveQuestion, h as importQuestionPaper, i as deleteExam, o as generateQuestions, r as categorizeQuestion, t as addQuestions, x as setAssignments, y as saveQuestion } from "./teacher.functions-BitVZgCN.mjs";
import { r as examEditorQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { i as TextField, r as TextAreaField, t as Field } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-CAg8VM1Z.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CgrSa5uA.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-CbCLjoiQ.mjs";
import { t as Route } from "./teacher.exams._examId.index-CKLrdXId.mjs";
import { n as ExamForm } from "./exam-form-B_B3_-94.mjs";
import { i as Trigger, n as List, r as Root2, t as Content } from "../_libs/radix-ui__react-tabs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams._examId.index-D_FfQoCb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var LETTERS = [
	"A",
	"B",
	"C",
	"D",
	"E",
	"F"
];
var emptyQuestion = () => ({
	type: "mcq",
	text: "",
	options: LETTERS.slice(0, 4).map((key) => ({
		key,
		text: ""
	})),
	correct: "A",
	explanation: "",
	marks: 1,
	topic: "",
	difficulty: "medium"
});
function QuestionEditor({ open, initial, subject, saving, onClose, onSave }) {
	const [q, setQ] = (0, import_react.useState)(initial);
	const [errors, setErrors] = (0, import_react.useState)({});
	const categorize = useServerFn(categorizeQuestion);
	const auto = useMutation({
		mutationFn: () => categorize({ data: {
			subject,
			text: q.text
		} }),
		onSuccess: (r) => {
			setQ((prev) => ({
				...prev,
				topic: r.topic,
				difficulty: r.difficulty
			}));
			toast.success(`Categorised as ${r.topic}, ${r.difficulty}`);
		},
		onError: (e) => toast.error(errorMessage(e, "The question could not be categorised."))
	});
	const setType = (type) => setQ((prev) => ({
		...prev,
		type,
		options: type === "mcq" ? prev.options.length >= 2 ? prev.options : emptyQuestion().options : [],
		correct: type === "mcq" ? "A" : type === "true_false" ? "true" : ""
	}));
	const submit = (e) => {
		e.preventDefault();
		const errs = {};
		if (q.text.trim().length < 5) errs["text"] = "Write the question (at least 5 characters)";
		if (!(q.marks >= .5)) errs["marks"] = "Marks must be at least 0.5";
		if (q.type === "mcq") {
			if (q.options.some((o) => !o.text.trim())) errs["options"] = "Fill in every option, or remove the empty ones";
			else if (!q.options.some((o) => o.key === q.correct)) errs["options"] = "Choose which option is correct";
		}
		if (q.type === "fill_blank" && !q.correct.trim()) errs["correct"] = "Enter the accepted answer";
		setErrors(errs);
		if (Object.keys(errs).length) return;
		onSave({
			...q,
			text: q.text.trim(),
			options: q.type === "mcq" ? q.options.map((o) => ({
				key: o.key,
				text: o.text.trim()
			})) : []
		});
	};
	const relabel = (options) => options.map((o, i) => ({
		key: LETTERS[i] ?? "A",
		text: o.text
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[92vh] max-w-2xl overflow-y-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "text-2xl",
				children: initial.id ? "Edit question" : "Add question"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Questions are read aloud, so avoid wording that depends on pictures, tables or layout." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				noValidate: true,
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Question type",
						htmlFor: "q-type",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: q.type,
							onValueChange: (v) => setType(v),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "q-type",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.entries(QUESTION_TYPE_LABEL).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: k,
								children: v
							}, k)) })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
						label: "Question",
						required: true,
						rows: 3,
						value: q.text,
						onChange: (e) => setQ({
							...q,
							text: e.target.value
						}),
						error: errors["text"],
						...q.type === "fill_blank" ? { hint: "Mark the gap with ______ (six underscores). It is read as “blank”." } : {}
					}),
					q.type === "mcq" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "mb-2 text-base font-semibold",
							children: "Options. Select the correct one."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
							value: q.correct,
							onValueChange: (v) => setQ({
								...q,
								correct: v
							}),
							className: "space-y-2",
							children: q.options.map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
										value: o.key,
										id: `opt-${o.key}`,
										"aria-label": `Option ${o.key} is correct`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
										htmlFor: `opt-text-${o.key}`,
										className: "w-6 text-base font-bold",
										children: o.key
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: `opt-text-${o.key}`,
										value: o.text,
										"aria-label": `Option ${o.key} text`,
										onChange: (e) => setQ({
											...q,
											options: q.options.map((x, n) => n === i ? {
												...x,
												text: e.target.value
											} : x)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										size: "icon",
										"aria-label": `Remove option ${o.key}`,
										disabled: q.options.length <= 2,
										onClick: () => setQ({
											...q,
											options: relabel(q.options.filter((_, n) => n !== i)),
											correct: "A"
										}),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { "aria-hidden": "true" })
									})
								]
							}, o.key))
						}),
						q.options.length < 6 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							className: "mt-2",
							onClick: () => setQ({
								...q,
								options: relabel([...q.options, {
									key: "",
									text: ""
								}])
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { "aria-hidden": "true" }), " Add option"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
							id: "options-error",
							message: errors["options"]
						})
					] }),
					q.type === "true_false" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "Correct answer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
						value: q.correct,
						onValueChange: (v) => setQ({
							...q,
							correct: v
						}),
						className: "flex gap-3",
						children: ["true", "false"].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: `tf-${v}`,
							className: "flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 border-border px-4 font-semibold capitalize has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent has-data-[state=checked]:text-accent-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
								id: `tf-${v}`,
								value: v
							}), v]
						}, v))
					})] }),
					q.type === "fill_blank" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Accepted answer",
						required: true,
						value: q.correct,
						onChange: (e) => setQ({
							...q,
							correct: e.target.value
						}),
						error: errors["correct"],
						hint: "Separate alternatives with a vertical bar, for example: gravity|gravitation. Capital letters and spaces are ignored."
					}),
					q.type === "descriptive" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
						label: "Model answer (for marking)",
						rows: 3,
						value: q.correct,
						onChange: (e) => setQ({
							...q,
							correct: e.target.value
						}),
						hint: "Used by you and by the AI marking suggestion. Students never see it during the exam."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
						label: q.type === "descriptive" ? "Marking notes" : "Explanation shown after the exam",
						rows: 2,
						value: q.explanation,
						onChange: (e) => setQ({
							...q,
							explanation: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
								label: "Marks",
								type: "number",
								inputMode: "decimal",
								min: .5,
								step: .5,
								required: true,
								value: Number.isNaN(q.marks) ? "" : q.marks,
								onChange: (e) => setQ({
									...q,
									marks: e.target.value === "" ? NaN : Number(e.target.value)
								}),
								error: errors["marks"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
								label: "Topic",
								value: q.topic,
								onChange: (e) => setQ({
									...q,
									topic: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Difficulty",
								htmlFor: "q-difficulty",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
									value: q.difficulty,
									onValueChange: (v) => setQ({
										...q,
										difficulty: v
									}),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
										id: "q-difficulty",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "easy",
											children: "Easy"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "medium",
											children: "Medium"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: "hard",
											children: "Hard"
										})
									] })]
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "secondary",
						disabled: auto.isPending || q.text.trim().length < 5,
						onClick: () => auto.mutate(),
						children: [auto.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							"aria-hidden": "true",
							className: "animate-spin"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { "aria-hidden": "true" }), auto.isPending ? "Categorising…" : "Set topic and difficulty with AI"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: onClose,
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							disabled: saving,
							children: [saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								"aria-hidden": "true",
								className: "animate-spin"
							}), saving ? "Saving…" : "Save question"]
						})]
					})
				]
			})]
		})
	});
}
var Checkbox = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox$1, {
	ref,
	className: cn("grid place-content-center peer h-4 w-4 shrink-0 rounded-sm border border-primary shadow cursor-pointer  disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxIndicator, {
		className: cn("grid place-content-center text-current"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
	})
}));
Checkbox.displayName = Checkbox$1.displayName;
var Tabs = Root2;
var TabsList = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, {
	ref,
	className: cn("inline-flex h-9 items-center justify-center rounded-lg bg-muted p-1 text-muted-foreground", className),
	...props
}));
TabsList.displayName = List.displayName;
var TabsTrigger = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trigger, {
	ref,
	className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background cursor-pointer transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow", className),
	...props
}));
TabsTrigger.displayName = Trigger.displayName;
var TabsContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content, {
	ref,
	className: cn("mt-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", className),
	...props
}));
TabsContent.displayName = Content.displayName;
var TYPES = [
	"mcq",
	"true_false",
	"fill_blank",
	"descriptive"
];
function ExamEditor() {
	const { examId } = Route.useParams();
	const { data } = useSuspenseQuery(examEditorQuery(examId));
	const { exam, questions } = data;
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const refresh = async () => {
		await queryClient.invalidateQueries({ queryKey: ["teacher"] });
		await queryClient.invalidateQueries({ queryKey: ["admin"] });
	};
	const onError = (fallback) => (e) => {
		toast.error(errorMessage(e, fallback));
	};
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [toDelete, setToDelete] = (0, import_react.useState)(null);
	const [deleteExamOpen, setDeleteExamOpen] = (0, import_react.useState)(false);
	const [aiOpen, setAiOpen] = (0, import_react.useState)(false);
	const [ai, setAi] = (0, import_react.useState)({
		topic: "",
		count: 5,
		difficulty: "mixed",
		types: [
			"mcq",
			"true_false",
			"fill_blank"
		]
	});
	const [paperOpen, setPaperOpen] = (0, import_react.useState)(false);
	const [paper, setPaper] = (0, import_react.useState)("");
	const [drafts, setDrafts] = (0, import_react.useState)(null);
	const [picked, setPicked] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [assignAll, setAssignAll] = (0, import_react.useState)(exam.assign_all);
	const [assigned, setAssigned] = (0, import_react.useState)(new Set(data.assigned));
	const fileRef = (0, import_react.useRef)(null);
	const saveQ = useServerFn(saveQuestion);
	const removeQ = useServerFn(deleteQuestion);
	const moveQ = useServerFn(moveQuestion);
	const addQs = useServerFn(addQuestions);
	const gen = useServerFn(generateQuestions);
	const importPaper = useServerFn(importQuestionPaper);
	const setStatus = useServerFn(setExamStatus);
	const removeExam = useServerFn(deleteExam);
	const assign = useServerFn(setAssignments);
	const save = useMutation({
		mutationFn: (q) => {
			const { id, ...question } = q;
			return saveQ({ data: {
				examId,
				...id ? { id } : {},
				question
			} });
		},
		onSuccess: async () => {
			setEditing(null);
			await refresh();
			toast.success("Question saved");
		},
		onError: onError("The question could not be saved.")
	});
	const remove = useMutation({
		mutationFn: (id) => removeQ({ data: {
			examId,
			id
		} }),
		onSuccess: async () => {
			setToDelete(null);
			await refresh();
			toast.success("Question deleted");
		},
		onError: onError("The question could not be deleted.")
	});
	const move = useMutation({
		mutationFn: (v) => moveQ({ data: {
			examId,
			...v
		} }),
		onSuccess: refresh,
		onError: onError("The question could not be moved.")
	});
	const status = useMutation({
		mutationFn: (s) => setStatus({ data: {
			id: examId,
			status: s
		} }),
		onSuccess: async (_, s) => {
			await refresh();
			toast.success(s === "published" ? "Exam published. Students were notified." : s === "closed" ? "Exam closed" : "Exam moved back to draft");
		},
		onError: onError("The exam status could not be changed.")
	});
	const destroy = useMutation({
		mutationFn: () => removeExam({ data: { id: examId } }),
		onSuccess: async () => {
			await refresh();
			toast.success("Exam deleted");
			navigate({ to: "/teacher/exams" });
		},
		onError: onError("The exam could not be deleted.")
	});
	const generate = useMutation({
		mutationFn: () => gen({ data: {
			subject: exam.subject,
			topic: ai.topic,
			count: ai.count,
			difficulty: ai.difficulty,
			types: ai.types
		} }),
		onSuccess: (r) => {
			setAiOpen(false);
			setDrafts(r.questions);
			setPicked(new Set(r.questions.map((_, i) => i)));
			if (!r.questions.length) toast.error("The AI returned no usable questions. Try a more specific topic.");
		},
		onError: onError("Questions could not be generated.")
	});
	const importQ = useMutation({
		mutationFn: () => importPaper({ data: { text: paper } }),
		onSuccess: (r) => {
			setPaperOpen(false);
			setDrafts(r.questions);
			setPicked(new Set(r.questions.map((_, i) => i)));
			if (!r.questions.length) toast.error("No questions were found in that paper.");
		},
		onError: onError("The question paper could not be read.")
	});
	const addDrafts = useMutation({
		mutationFn: () => addQs({ data: {
			examId,
			questions: (drafts ?? []).filter((_, i) => picked.has(i)).map(({ id: _id, ...q }) => q)
		} }),
		onSuccess: async (r) => {
			setDrafts(null);
			await refresh();
			toast.success(`${r.added} ${r.added === 1 ? "question" : "questions"} added`);
		},
		onError: onError("The questions could not be added.")
	});
	const saveAssign = useMutation({
		mutationFn: () => assign({ data: {
			examId,
			assignAll,
			studentIds: [...assigned]
		} }),
		onSuccess: async () => {
			await refresh();
			toast.success("Assignment saved");
		},
		onError: onError("The assignment could not be saved.")
	});
	const onFile = async (file) => {
		if (!file) return;
		if (file.size > 2e5) {
			toast.error("That file is too large. Upload a text file under 200 KB.");
			return;
		}
		setPaper((await file.text()).slice(0, 2e4));
	};
	const totalMarks = questions.reduce((s, q) => s + q.marks, 0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "link",
			className: "mb-2 px-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/teacher/exams",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { "aria-hidden": "true" }), " My exams"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: `${exam.subject} · ${exam.mode === "practice" ? "practice set" : "exam"}`,
			title: exam.title,
			description: `${questions.length} questions · ${totalMarks} marks · ${exam.duration_minutes} minutes · ${data.attempts} attempts`,
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: exam.status }),
				exam.status !== "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					disabled: status.isPending,
					onClick: () => status.mutate("published"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { "aria-hidden": "true" }), " Publish"]
				}),
				exam.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: status.isPending,
					onClick: () => status.mutate("closed"),
					children: "Close exam"
				}),
				exam.status !== "draft" && data.attempts === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: status.isPending,
					onClick: () => status.mutate("draft"),
					children: "Back to draft"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/teacher/exams/$examId/live",
						params: { examId },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { "aria-hidden": "true" }), " Live"]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/teacher/exams/$examId/results",
						params: { examId },
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { "aria-hidden": "true" }), " Results"]
					})
				})
			] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
			defaultValue: "questions",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
					className: "h-auto flex-wrap",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "questions",
							className: "min-h-10 px-4 text-base",
							children: "Questions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "students",
							className: "min-h-10 px-4 text-base",
							children: "Students"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "settings",
							className: "min-h-10 px-4 text-base",
							children: "Settings"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "questions",
					className: "mt-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									onClick: () => setEditing(emptyQuestion()),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { "aria-hidden": "true" }), " Add question"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "secondary",
									onClick: () => setAiOpen(true),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { "aria-hidden": "true" }), " Generate with AI"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									onClick: () => setPaperOpen(true),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { "aria-hidden": "true" }), " Upload question paper"]
								})
							]
						}),
						data.attempts > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-4 rounded-xl bg-muted p-3",
							children: "Students have already taken this exam. If you change marks or answers, their results are recalculated."
						}),
						!questions.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							icon: FileQuestionMark,
							title: "No questions yet",
							description: "Add questions one at a time, generate a set with AI, or upload an existing question paper."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "space-y-3",
							children: questions.map((q, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 text-sm font-semibold",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "rounded-full bg-accent px-3 py-1 text-accent-foreground",
												children: ["Question ", i + 1]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-muted px-3 py-1",
												children: QUESTION_TYPE_LABEL[q.type] ?? q.type
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "rounded-full bg-muted px-3 py-1",
												children: [q.marks, " marks"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-muted px-3 py-1",
												children: q.topic
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-muted px-3 py-1 capitalize",
												children: q.difficulty
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "ml-auto flex gap-1",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														type: "button",
														variant: "outline",
														size: "icon",
														"aria-label": `Move question ${i + 1} up`,
														disabled: i === 0 || move.isPending,
														onClick: () => move.mutate({
															id: q.id,
															direction: "up"
														}),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { "aria-hidden": "true" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														type: "button",
														variant: "outline",
														size: "icon",
														"aria-label": `Move question ${i + 1} down`,
														disabled: i === questions.length - 1 || move.isPending,
														onClick: () => move.mutate({
															id: q.id,
															direction: "down"
														}),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { "aria-hidden": "true" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														type: "button",
														variant: "outline",
														size: "icon",
														"aria-label": `Edit question ${i + 1}`,
														onClick: () => setEditing({
															...q,
															type: q.type,
															difficulty: q.difficulty
														}),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { "aria-hidden": "true" })
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														type: "button",
														variant: "outline",
														size: "icon",
														"aria-label": `Delete question ${i + 1}`,
														onClick: () => setToDelete({
															id: q.id,
															text: q.text
														}),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { "aria-hidden": "true" })
													})
												]
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-lg font-semibold",
										children: q.text
									}),
									q.type === "mcq" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
										className: "mt-2 grid gap-1 sm:grid-cols-2",
										children: q.options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
											className: o.key === q.correct ? "font-bold text-success" : "",
											children: [
												o.key,
												". ",
												o.text,
												o.key === q.correct && " (correct)"
											]
										}, o.key))
									}),
									q.type !== "mcq" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold",
											children: q.type === "descriptive" ? "Model answer: " : "Answer: "
										}), q.correct || "—"]
									})
								]
							}, q.id))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
					value: "students",
					className: "mt-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-border bg-card p-6 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-xl font-bold",
								children: "Who can take this exam"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: "assign-all",
								className: "mt-4 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 text-lg font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									id: "assign-all",
									checked: assignAll,
									onCheckedChange: (v) => setAssignAll(v === true),
									className: "size-5"
								}), "All students"]
							}),
							!assignAll && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
								className: "mt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
									className: "mb-2 text-base font-semibold",
									children: [
										"Selected students (",
										assigned.size,
										" of ",
										data.students.length,
										")"
									]
								}), !data.students.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-muted-foreground",
									children: "No students are registered yet."
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "grid gap-2 sm:grid-cols-2",
									children: data.students.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										htmlFor: `st-${s.id}`,
										className: "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
											id: `st-${s.id}`,
											className: "size-5",
											checked: assigned.has(s.id),
											onCheckedChange: (v) => setAssigned((prev) => {
												const next = new Set(prev);
												if (v === true) next.add(s.id);
												else next.delete(s.id);
												return next;
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block font-semibold",
											children: s.full_name || s.email
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-sm text-muted-foreground",
											children: [s.email, s.grade ? ` · ${s.grade}` : ""]
										})] })]
									}) }, s.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								className: "mt-5",
								disabled: saveAssign.isPending,
								onClick: () => saveAssign.mutate(),
								children: [saveAssign.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
									"aria-hidden": "true",
									className: "animate-spin"
								}), "Save assignment"]
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
					value: "settings",
					className: "mt-5 space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamForm, {
						initial: {
							id: exam.id,
							title: exam.title,
							subject: exam.subject,
							description: exam.description,
							instructions: exam.instructions,
							mode: exam.mode,
							duration_minutes: exam.duration_minutes,
							negative_marks: exam.negative_marks,
							starts_at: exam.starts_at,
							ends_at: exam.ends_at,
							show_result_instantly: exam.show_result_instantly,
							allow_pause: exam.allow_pause,
							max_pause_minutes: exam.max_pause_minutes
						},
						onSaved: () => void 0
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						"aria-labelledby": "danger-heading",
						className: "rounded-2xl border-2 border-destructive bg-card p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "danger-heading",
								className: "text-xl font-bold",
								children: "Delete this exam"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-muted-foreground",
								children: "Deletes the exam, its questions and every student attempt. This cannot be undone."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "destructive",
								className: "mt-4",
								onClick: () => setDeleteExamOpen(true),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { "aria-hidden": "true" }), " Delete exam"]
							})
						]
					})]
				})
			]
		}),
		editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestionEditor, {
			open: true,
			initial: editing,
			subject: exam.subject,
			saving: save.isPending,
			onClose: () => setEditing(null),
			onSave: (q) => save.mutate(q)
		}, editing.id ?? "new"),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: !!toDelete,
			onOpenChange: (o) => !o && setToDelete(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogTitle, { children: "Delete this question?" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, {
				className: "text-base",
				children: [
					"“",
					toDelete?.text,
					"” will be removed, along with any answers students gave to it."
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Keep question" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: (e) => {
					e.preventDefault();
					if (toDelete) remove.mutate(toDelete.id);
				},
				children: remove.isPending ? "Deleting…" : "Delete question"
			})] })] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: deleteExamOpen,
			onOpenChange: setDeleteExamOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
				"Delete “",
				exam.title,
				"”?"
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, {
				className: "text-base",
				children: [
					"This deletes ",
					questions.length,
					" questions and ",
					data.attempts,
					" student attempts. It cannot be undone."
				]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Keep exam" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: (e) => {
					e.preventDefault();
					destroy.mutate();
				},
				children: destroy.isPending ? "Deleting…" : "Delete exam"
			})] })] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: aiOpen,
			onOpenChange: setAiOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-2xl",
						children: "Generate questions with AI"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "You review every question before it is added to the exam." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
								label: "Topic or syllabus",
								required: true,
								rows: 3,
								value: ai.topic,
								onChange: (e) => setAi({
									...ai,
									topic: e.target.value
								}),
								hint: `For example: “Photosynthesis and plant nutrition for Class 10”. Subject: ${exam.subject}.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
									label: "Number of questions",
									type: "number",
									min: 1,
									max: 15,
									value: ai.count,
									onChange: (e) => setAi({
										...ai,
										count: Math.min(15, Math.max(1, Number(e.target.value) || 1))
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Difficulty",
									htmlFor: "ai-difficulty",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: ai.difficulty,
										onValueChange: (v) => setAi({
											...ai,
											difficulty: v
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
											id: "ai-difficulty",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "mixed",
												children: "Mixed"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "easy",
												children: "Easy"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "medium",
												children: "Medium"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
												value: "hard",
												children: "Hard"
											})
										] })]
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "mb-2 text-base font-semibold",
								children: "Question types"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-2 sm:grid-cols-2",
								children: TYPES.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									htmlFor: `ai-${t}`,
									className: "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border px-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
										id: `ai-${t}`,
										className: "size-5",
										checked: ai.types.includes(t),
										onCheckedChange: (v) => setAi({
											...ai,
											types: v === true ? [...ai.types, t] : ai.types.filter((x) => x !== t)
										})
									}), QUESTION_TYPE_LABEL[t]]
								}, t))
							})] })
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setAiOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							disabled: generate.isPending || ai.topic.trim().length < 2 || !ai.types.length,
							onClick: () => generate.mutate(),
							children: [generate.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								"aria-hidden": "true",
								className: "animate-spin"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { "aria-hidden": "true" }), generate.isPending ? "Generating, this can take a minute…" : "Generate"]
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: paperOpen,
			onOpenChange: setPaperOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-w-2xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
						className: "text-2xl",
						children: "Upload a question paper"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Upload a plain text file (.txt, .md or .csv) or paste the paper. AI turns it into structured questions for you to review." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "paper-file",
							className: "mb-1.5 block text-base font-semibold",
							children: "Question paper file"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							ref: fileRef,
							id: "paper-file",
							type: "file",
							accept: ".txt,.md,.csv,text/plain",
							onChange: (e) => void onFile(e.target.files?.[0]),
							className: "block w-full rounded-lg border border-input bg-card p-2 text-base file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:font-semibold file:text-primary-foreground"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
							label: "Question paper text",
							rows: 10,
							value: paper,
							onChange: (e) => setPaper(e.target.value),
							hint: `${paper.length.toLocaleString()} of 20,000 characters`,
							maxLength: 2e4
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setPaperOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							disabled: importQ.isPending || paper.trim().length < 20,
							onClick: () => importQ.mutate(),
							children: [importQ.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								"aria-hidden": "true",
								className: "animate-spin"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { "aria-hidden": "true" }), importQ.isPending ? "Reading the paper…" : "Extract questions"]
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!drafts?.length,
			onOpenChange: (o) => !o && setDrafts(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-h-[92vh] max-w-3xl overflow-y-auto",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
						className: "text-2xl",
						children: [
							"Review ",
							drafts?.length,
							" questions"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Untick any question you do not want. You can edit questions after adding them." })] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "space-y-3",
						children: drafts?.map((q, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "rounded-xl border border-border p-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								htmlFor: `draft-${i}`,
								className: "flex cursor-pointer items-start gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
									id: `draft-${i}`,
									className: "mt-1 size-5",
									checked: picked.has(i),
									onCheckedChange: (v) => setPicked((prev) => {
										const next = new Set(prev);
										if (v === true) next.add(i);
										else next.delete(i);
										return next;
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-sm font-semibold text-muted-foreground",
										children: [
											QUESTION_TYPE_LABEL[q.type],
											" · ",
											q.marks,
											" marks · ",
											q.topic,
											" · ",
											q.difficulty
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-lg font-semibold",
										children: q.text
									}),
									q.type === "mcq" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block",
										children: q.options.map((o) => `${o.key}. ${o.text}`).join("   ")
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-success",
										children: ["Answer: ", q.correct]
									})
								] })]
							})
						}, i))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setDrafts(null),
							children: "Discard"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							disabled: addDrafts.isPending || !picked.size,
							onClick: () => addDrafts.mutate(),
							children: [
								addDrafts.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
									"aria-hidden": "true",
									className: "animate-spin"
								}),
								"Add ",
								picked.size,
								" ",
								picked.size === 1 ? "question" : "questions"
							]
						})]
					})
				]
			})
		})
	] });
}
//#endregion
export { ExamEditor as component };
