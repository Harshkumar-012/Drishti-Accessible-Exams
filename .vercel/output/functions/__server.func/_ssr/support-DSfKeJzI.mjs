import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, L as MessageSquare, v as Send } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, m as StatusBadge, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { a as object, o as string, t as _enum } from "../_libs/zod.mjs";
import { l as submitFeedback } from "./account.functions-iDpmlszU.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { r as useMe } from "./use-me-CGYLwQp1.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as TextField, o as fieldErrors, r as TextAreaField, t as Field } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
import { t as myFeedbackQuery } from "./support-DlOklNrR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/support-DSfKeJzI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var schema = object({
	category: _enum([
		"feedback",
		"complaint",
		"accessibility",
		"technical"
	]),
	subject: string().trim().min(3, "Add a short subject").max(120, "Keep the subject under 120 characters"),
	message: string().trim().min(10, "Describe the issue in at least 10 characters").max(2e3, "Keep the message under 2,000 characters")
});
var CATEGORIES = {
	accessibility: "Accessibility or accommodation request",
	technical: "Technical problem",
	complaint: "Complaint",
	feedback: "General feedback"
};
function SupportPage() {
	const me = useMe();
	const { data } = useSuspenseQuery(myFeedbackQuery);
	const queryClient = useQueryClient();
	const { speak } = useVoice();
	const send = useServerFn(submitFeedback);
	const [form, setForm] = (0, import_react.useState)({
		category: "accessibility",
		subject: "",
		message: ""
	});
	const [errors, setErrors] = (0, import_react.useState)({});
	const mutation = useMutation({
		mutationFn: (input) => send({ data: input }),
		onSuccess: async () => {
			setForm({
				category: "accessibility",
				subject: "",
				message: ""
			});
			await queryClient.invalidateQueries({ queryKey: ["feedback"] });
			toast.success("Message sent");
			speak("Your message was sent. You will get a notification when the support team replies.");
		},
		onError: (e) => {
			const message = errorMessage(e, "Your message could not be sent.");
			toast.error(message);
			speak(message);
		}
	});
	const onSubmit = (e) => {
		e.preventDefault();
		const parsed = schema.safeParse(form);
		if (!parsed.success) {
			const errs = fieldErrors(parsed.error.issues);
			setErrors(errs);
			speak(`Please fix: ${Object.values(errs).join(". ")}`);
			return;
		}
		setErrors({});
		mutation.mutate(parsed.data);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Feedback and support",
		description: me.settings.supportMessage || "Tell us what is working and what is not."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			noValidate: true,
			className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold",
					children: "Send a message"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "What is this about?",
					htmlFor: "category",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: form.category,
						onValueChange: (v) => setForm({
							...form,
							category: v
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "category",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: Object.entries(CATEGORIES).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: k,
							children: v
						}, k)) })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Subject",
					required: true,
					maxLength: 120,
					value: form.subject,
					onChange: (e) => setForm({
						...form,
						subject: e.target.value
					}),
					error: errors["subject"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
					label: "Message",
					required: true,
					rows: 6,
					maxLength: 2e3,
					value: form.message,
					onChange: (e) => setForm({
						...form,
						message: e.target.value
					}),
					error: errors["message"],
					hint: "Include the exam name and what you were doing, if it helps."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					disabled: mutation.isPending,
					children: [mutation.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						"aria-hidden": "true",
						className: "animate-spin"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { "aria-hidden": "true" }), mutation.isPending ? "Sending…" : "Send message"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "mine-heading",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "mine-heading",
				className: "mb-4 text-xl font-bold",
				children: "Your messages"
			}), !data.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: MessageSquare,
				title: "No messages yet",
				description: "Messages you send and the replies from the support team appear here."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-3",
				children: data.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: f.status }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-sm text-muted-foreground",
								children: [
									CATEGORIES[f.category] ?? f.category,
									" · ",
									formatDate(f.created_at)
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-2 text-lg font-bold",
							children: f.subject
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 whitespace-pre-line",
							children: f.message
						}),
						f.admin_response && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 rounded-xl bg-secondary p-4 text-secondary-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold uppercase tracking-widest",
								children: "Reply from support"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 whitespace-pre-line",
								children: f.admin_response
							})]
						})
					]
				}, f.id))
			})]
		})]
	})] });
}
//#endregion
export { SupportPage as component };
