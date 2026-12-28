import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { $ as KeyRound, K as LoaderCircle, S as Save } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { i as usePrefs } from "./prefs-provider-WcR2B4zf.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { a as object, o as string } from "../_libs/zod.mjs";
import { d as updateProfile } from "./account.functions-iDpmlszU.mjs";
import { o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { r as useMe } from "./use-me-CGYLwQp1.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as TextField, o as fieldErrors, t as Field } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/profile-Ca1E4x3d.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var schema = object({
	full_name: string().trim().min(2, "Enter your full name").max(100),
	institution: string().trim().max(150),
	grade: string().trim().max(50),
	subject: string().trim().max(100),
	language: string().min(2)
});
function ProfilePage() {
	const me = useMe();
	const queryClient = useQueryClient();
	const { setLanguage } = usePrefs();
	const { speak } = useVoice();
	const save = useServerFn(updateProfile);
	const [form, setForm] = (0, import_react.useState)({
		full_name: me.profile.full_name,
		institution: me.profile.institution,
		grade: me.profile.grade,
		subject: me.profile.subject,
		language: me.profile.language
	});
	const [errors, setErrors] = (0, import_react.useState)({});
	const [pw, setPw] = (0, import_react.useState)({
		current: "",
		next: "",
		confirm: ""
	});
	const [pwErrors, setPwErrors] = (0, import_react.useState)({});
	const [pwBusy, setPwBusy] = (0, import_react.useState)(false);
	const mutation = useMutation({
		mutationFn: (data) => save({ data }),
		onSuccess: async () => {
			setLanguage(form.language);
			await queryClient.invalidateQueries({ queryKey: ["me"] });
			toast.success("Profile saved");
			speak("Profile saved.");
		},
		onError: (e) => toast.error(errorMessage(e))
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
	const changePassword = async (e) => {
		e.preventDefault();
		const errs = {};
		if (!pw.current) errs["current"] = "Enter your current password";
		if (pw.next.length < 8) errs["next"] = "The new password needs at least 8 characters";
		if (pw.confirm !== pw.next) errs["confirm"] = "The two passwords do not match";
		setPwErrors(errs);
		if (Object.keys(errs).length) {
			speak(`Please fix: ${Object.values(errs).join(". ")}`);
			return;
		}
		setPwBusy(true);
		const { error } = await supabase.auth.updateUser({
			password: pw.next,
			current_password: pw.current
		});
		setPwBusy(false);
		if (error) {
			const lower = error.message.toLowerCase();
			const message = lower.includes("current") || lower.includes("invalid") ? "The current password is not correct." : lower.includes("different") ? "Choose a password you have not used before." : "The password could not be changed. Please try again.";
			setPwErrors({ form: message });
			speak(message);
			return;
		}
		setPw({
			current: "",
			next: "",
			confirm: ""
		});
		toast.success("Password changed");
		speak("Password changed.");
	};
	const isStudent = me.role === "student";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Profile",
		description: "Your details and sign-in password."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			noValidate: true,
			className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold",
					children: "Your details"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Full name",
					autoComplete: "name",
					required: true,
					value: form.full_name,
					onChange: (e) => setForm({
						...form,
						full_name: e.target.value
					}),
					error: errors["full_name"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Email address",
					value: me.profile.email,
					readOnly: true,
					hint: "Your email address cannot be changed here."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "School or institution",
					autoComplete: "organization",
					value: form.institution,
					onChange: (e) => setForm({
						...form,
						institution: e.target.value
					}),
					error: errors["institution"]
				}),
				isStudent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Class or grade",
					value: form.grade,
					onChange: (e) => setForm({
						...form,
						grade: e.target.value
					}),
					error: errors["grade"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Subjects you teach",
					value: form.subject,
					onChange: (e) => setForm({
						...form,
						subject: e.target.value
					}),
					error: errors["subject"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Language for voice and speech recognition",
					htmlFor: "profile-language",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: form.language,
						onValueChange: (v) => setForm({
							...form,
							language: v
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "profile-language",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: me.settings.languages.filter((l) => l.enabled || l.code === form.language).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: l.code,
							children: l.label
						}, l.code)) })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					disabled: mutation.isPending,
					children: [mutation.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						"aria-hidden": "true",
						className: "animate-spin"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { "aria-hidden": "true" }), mutation.isPending ? "Saving…" : "Save profile"]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "account-heading",
				className: "rounded-2xl border border-border bg-card p-6 shadow-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "account-heading",
					className: "text-xl font-bold",
					children: "Account"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-3 grid grid-cols-2 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Role"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "text-lg font-semibold capitalize",
							children: me.role === "admin" ? "Administrator" : me.role
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Member since"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "text-lg font-semibold",
							children: formatDate(me.profile.created_at)
						})] }),
						isStudent && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "col-span-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
									className: "text-sm font-medium text-muted-foreground",
									children: "Exam accommodation"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "text-lg font-semibold",
									children: me.profile.extra_time_percent ? `${me.profile.extra_time_percent}% extra time in every exam` : "No extra time on record"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Extra time is set by the administrator. Use Feedback and support to request a change."
								})
							]
						})
					]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => void changePassword(e),
				noValidate: true,
				className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-bold",
						children: "Change password"
					}),
					pwErrors["form"] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive",
						children: pwErrors["form"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Current password",
						type: "password",
						autoComplete: "current-password",
						required: true,
						value: pw.current,
						onChange: (e) => setPw({
							...pw,
							current: e.target.value
						}),
						error: pwErrors["current"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "New password",
						type: "password",
						autoComplete: "new-password",
						required: true,
						hint: "At least 8 characters.",
						value: pw.next,
						onChange: (e) => setPw({
							...pw,
							next: e.target.value
						}),
						error: pwErrors["next"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Confirm new password",
						type: "password",
						autoComplete: "new-password",
						required: true,
						value: pw.confirm,
						onChange: (e) => setPw({
							...pw,
							confirm: e.target.value
						}),
						error: pwErrors["confirm"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						variant: "outline",
						disabled: pwBusy,
						children: [pwBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							"aria-hidden": "true",
							className: "animate-spin"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { "aria-hidden": "true" }), pwBusy ? "Changing…" : "Change password"]
					})
				]
			})]
		})]
	})] });
}
//#endregion
export { ProfilePage as component };
