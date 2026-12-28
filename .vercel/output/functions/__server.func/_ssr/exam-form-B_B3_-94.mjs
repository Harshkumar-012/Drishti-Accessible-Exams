import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, S as Save } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { a as object, i as number, o as string, t as _enum } from "../_libs/zod.mjs";
import { o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { v as saveExam } from "./teacher.functions-BitVZgCN.mjs";
import { a as ToggleRow, i as TextField, o as fieldErrors, r as TextAreaField, t as Field } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/exam-form-B_B3_-94.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EMPTY_EXAM = {
	title: "",
	subject: "",
	description: "",
	instructions: "Listen to each question fully before answering. Say \"read question\" to hear it again, \"select option A\" to choose an answer and \"next question\" to move on. Say \"submit exam\" when you finish.",
	mode: "exam",
	duration_minutes: 30,
	negative_marks: 0,
	starts_at: null,
	ends_at: null,
	show_result_instantly: false,
	allow_pause: false,
	max_pause_minutes: 10
};
var schema = object({
	title: string().trim().min(3, "Give the exam a title of at least 3 characters").max(150, "Keep the title under 150 characters"),
	subject: string().trim().min(2, "Enter a subject").max(80),
	description: string().trim().max(500, "Keep the description under 500 characters"),
	instructions: string().trim().max(3e3, "Keep the instructions under 3,000 characters"),
	mode: _enum(["exam", "practice"]),
	duration_minutes: number({ error: "Enter the duration in minutes" }).int("Use whole minutes").min(1, "Duration must be at least 1 minute").max(600, "Duration cannot exceed 600 minutes"),
	negative_marks: number({ error: "Enter a number" }).min(0, "Negative marks cannot be below 0").max(10),
	max_pause_minutes: number({ error: "Enter a number" }).int().min(0).max(120)
});
var toLocal = (iso) => {
	if (!iso) return "";
	const d = new Date(iso);
	return (/* @__PURE__ */ new Date(d.getTime() - d.getTimezoneOffset() * 6e4)).toISOString().slice(0, 16);
};
var toIso = (local) => local ? new Date(local).toISOString() : null;
function ExamForm({ initial, onSaved }) {
	const queryClient = useQueryClient();
	const save = useServerFn(saveExam);
	const [form, setForm] = (0, import_react.useState)(initial);
	const [starts, setStarts] = (0, import_react.useState)(toLocal(initial.starts_at));
	const [ends, setEnds] = (0, import_react.useState)(toLocal(initial.ends_at));
	const [errors, setErrors] = (0, import_react.useState)({});
	const mutation = useMutation({
		mutationFn: (data) => save({ data }),
		onSuccess: async (r) => {
			await queryClient.invalidateQueries({ queryKey: ["teacher"] });
			await queryClient.invalidateQueries({ queryKey: ["admin"] });
			toast.success(initial.id ? "Exam saved" : "Exam created");
			onSaved(r.id);
		},
		onError: (e) => toast.error(errorMessage(e, "The exam could not be saved."))
	});
	const onSubmit = (e) => {
		e.preventDefault();
		const parsed = schema.safeParse(form);
		const errs = parsed.success ? {} : fieldErrors(parsed.error.issues);
		if (starts && ends && new Date(ends) <= new Date(starts)) errs["ends_at"] = "The closing time must be after the opening time";
		setErrors(errs);
		if (!parsed.success || Object.keys(errs).length) return;
		mutation.mutate({
			...initial.id ? { id: initial.id } : {},
			...parsed.data,
			starts_at: toIso(starts),
			ends_at: toIso(ends),
			show_result_instantly: form.show_result_instantly,
			allow_pause: form.allow_pause
		});
	};
	const num = (key) => (e) => setForm({
		...form,
		[key]: e.target.value === "" ? NaN : Number(e.target.value)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit,
		noValidate: true,
		className: "grid gap-6 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "basics-heading",
			className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "basics-heading",
					className: "text-xl font-bold",
					children: "Basics"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Title",
					required: true,
					value: form.title,
					onChange: (e) => setForm({
						...form,
						title: e.target.value
					}),
					error: errors["title"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Subject",
					required: true,
					value: form.subject,
					onChange: (e) => setForm({
						...form,
						subject: e.target.value
					}),
					error: errors["subject"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Type",
					htmlFor: "exam-mode",
					hint: "Practice sets can be retaken and allow AI explanations. Exams allow one attempt and no AI help.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: form.mode,
						onValueChange: (v) => setForm({
							...form,
							mode: v
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "exam-mode",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "exam",
							children: "Exam"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "practice",
							children: "Practice set"
						})] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
					label: "Short description",
					rows: 2,
					value: form.description,
					onChange: (e) => setForm({
						...form,
						description: e.target.value
					}),
					error: errors["description"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
					label: "Instructions read to students",
					rows: 6,
					value: form.instructions,
					onChange: (e) => setForm({
						...form,
						instructions: e.target.value
					}),
					error: errors["instructions"],
					hint: "These are spoken aloud before the exam starts, so write them the way you would say them."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "rules-heading",
			className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "rules-heading",
					className: "text-xl font-bold",
					children: "Timing and marking"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-5 sm:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							label: "Duration in minutes",
							type: "number",
							inputMode: "numeric",
							min: 1,
							max: 600,
							required: true,
							value: Number.isNaN(form.duration_minutes) ? "" : form.duration_minutes,
							onChange: num("duration_minutes"),
							error: errors["duration_minutes"],
							hint: "Approved extra time is added per student."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							label: "Marks lost per wrong answer",
							type: "number",
							inputMode: "decimal",
							min: 0,
							max: 10,
							step: .25,
							value: Number.isNaN(form.negative_marks) ? "" : form.negative_marks,
							onChange: num("negative_marks"),
							error: errors["negative_marks"],
							hint: "Applies to multiple-choice and true or false. Use 0 for none."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							label: "Opens at (optional)",
							type: "datetime-local",
							value: starts,
							onChange: (e) => setStarts(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							label: "Closes at (optional)",
							type: "datetime-local",
							value: ends,
							onChange: (e) => setEnds(e.target.value),
							error: errors["ends_at"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
					label: "Show the result as soon as a student submits",
					description: "When off, students see marks only after you publish the results.",
					checked: form.show_result_instantly,
					onChange: (v) => setForm({
						...form,
						show_result_instantly: v
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
					label: "Allow students to pause",
					description: "The clock stops while paused, up to the limit below.",
					checked: form.allow_pause,
					onChange: (v) => setForm({
						...form,
						allow_pause: v
					})
				}),
				form.allow_pause && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Total pause allowed, in minutes",
					type: "number",
					inputMode: "numeric",
					min: 0,
					max: 120,
					value: Number.isNaN(form.max_pause_minutes) ? "" : form.max_pause_minutes,
					onChange: num("max_pause_minutes"),
					error: errors["max_pause_minutes"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					size: "lg",
					disabled: mutation.isPending,
					children: [mutation.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						"aria-hidden": "true",
						className: "animate-spin"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { "aria-hidden": "true" }), mutation.isPending ? "Saving…" : initial.id ? "Save exam settings" : "Create exam and add questions"]
				})
			]
		})]
	});
}
//#endregion
export { ExamForm as n, EMPTY_EXAM as t };
