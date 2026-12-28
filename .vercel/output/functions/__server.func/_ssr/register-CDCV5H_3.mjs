import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { E as Presentation, K as LoaderCircle, U as MailCheck, a as UserPlus, rt as GraduationCap } from "../_libs/lucide-react.mjs";
import { t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { i as usePrefs } from "./prefs-provider-WcR2B4zf.mjs";
import { f as usePageSummary, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { a as object, o as string } from "../_libs/zod.mjs";
import { r as getPublicInfo } from "./account.functions-iDpmlszU.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { i as TextField, o as fieldErrors, t as Field } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
import { t as AuthLayout } from "./auth-layout-CO60hRH6.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-CbCLjoiQ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/register-CDCV5H_3.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var schema = object({
	fullName: string().trim().min(2, "Enter your full name").max(100, "The name is too long"),
	email: string().trim().email("Enter a valid email address").max(200),
	password: string().min(8, "The password needs at least 8 characters").max(72, "The password is too long"),
	institution: string().trim().max(150, "The school name is too long")
});
var GUIDE = "Registration page. First choose whether you are a student or a teacher. Then fill in your full name, email address, a password of at least eight characters, your school, and your preferred language. Press Tab to move between fields and Enter to create the account. Teacher accounts are approved by an administrator before they can create exams.";
function RegisterPage() {
	const { speak } = useVoice();
	const { setLanguage } = usePrefs();
	const info = useServerFn(getPublicInfo);
	const { data } = useQuery({
		queryKey: ["public-info"],
		queryFn: () => info()
	});
	const [role, setRole] = (0, import_react.useState)("student");
	const [form, setForm] = (0, import_react.useState)({
		fullName: "",
		email: "",
		password: "",
		institution: ""
	});
	const [language, setLang] = (0, import_react.useState)("en-IN");
	const [errors, setErrors] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sentTo, setSentTo] = (0, import_react.useState)("");
	usePageSummary(GUIDE);
	const set = (key) => (e) => setForm((f) => ({
		...f,
		[key]: e.target.value
	}));
	const onSubmit = async (e) => {
		e.preventDefault();
		const parsed = schema.safeParse(form);
		if (!parsed.success) {
			const errs = fieldErrors(parsed.error.issues);
			setErrors(errs);
			speak(`Please fix: ${Object.values(errs).join(". ")}`);
			return;
		}
		setErrors({});
		setBusy(true);
		const { data: result, error } = await supabase.auth.signUp({
			email: parsed.data.email,
			password: parsed.data.password,
			options: {
				emailRedirectTo: window.location.origin,
				data: {
					full_name: parsed.data.fullName,
					institution: parsed.data.institution,
					requested_role: role,
					language
				}
			}
		});
		setBusy(false);
		if (error) {
			const message = error.message.toLowerCase().includes("registered") ? "An account with this email already exists. Sign in instead." : error.message.toLowerCase().includes("password") ? "Choose a stronger password. Avoid common or leaked passwords." : "The account could not be created. Please try again.";
			setErrors({ form: message });
			speak(message);
			return;
		}
		if (result.user && result.user.identities?.length === 0) {
			const message = "An account with this email already exists. Sign in instead.";
			setErrors({ form: message });
			speak(message);
			return;
		}
		setLanguage(language);
		setSentTo(parsed.data.email);
		speak(`Account created. We sent a confirmation link to ${parsed.data.email}. Open it to finish, then sign in.`);
	};
	if (sentTo) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLayout, {
		title: "Check your email",
		subtitle: "One more step to finish creating your account.",
		guide: `We sent a confirmation link to ${sentTo}. Open it, then return here and sign in.`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "status",
			className: "rounded-2xl border border-border bg-card p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MailCheck, {
					"aria-hidden": "true",
					className: "mb-3 size-10 text-primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-lg",
					children: [
						"We sent a confirmation link to ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: sentTo }),
						". Open the link, then sign in."
					]
				}),
				role === "teacher" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-muted-foreground",
					children: "After you confirm, an administrator reviews your teacher account before you can create exams."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "lg",
					className: "mt-5 w-full",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/auth",
						children: "Go to sign in"
					})
				})
			]
		})
	});
	const closed = data && !data.registrationOpen;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLayout, {
		title: "Create your account",
		subtitle: "Free for students and teachers.",
		guide: GUIDE,
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"Already registered?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/auth",
				className: "font-semibold text-primary underline underline-offset-4",
				children: "Sign in"
			})
		] }),
		children: closed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "status",
			className: "rounded-2xl border border-border bg-card p-6 text-lg",
			children: "Registration is closed at the moment. Please contact your school administrator for an account."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: (e) => void onSubmit(e),
			noValidate: true,
			className: "space-y-5",
			children: [
				errors["form"] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive",
					children: errors["form"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "mb-2 text-base font-semibold",
					children: "I am registering as"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
					value: role,
					onValueChange: setRole,
					className: "grid grid-cols-2 gap-3",
					children: [{
						value: "student",
						label: "Student",
						icon: GraduationCap
					}, {
						value: "teacher",
						label: "Teacher",
						icon: Presentation
					}].map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						htmlFor: `role-${o.value}`,
						className: "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-card px-4 py-3 font-semibold has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
								id: `role-${o.value}`,
								value: o.value
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(o.icon, {
								"aria-hidden": "true",
								className: "size-5"
							}),
							o.label
						]
					}, o.value))
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Full name",
					autoComplete: "name",
					required: true,
					spoken: true,
					value: form.fullName,
					onChange: set("fullName"),
					error: errors["fullName"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Email address",
					type: "email",
					autoComplete: "email",
					required: true,
					spoken: true,
					value: form.email,
					onChange: set("email"),
					error: errors["email"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "Password",
					type: "password",
					autoComplete: "new-password",
					required: true,
					spoken: true,
					hint: "At least 8 characters.",
					value: form.password,
					onChange: set("password"),
					error: errors["password"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					label: "School or institution",
					autoComplete: "organization",
					spoken: true,
					value: form.institution,
					onChange: set("institution"),
					error: errors["institution"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Preferred language for voice",
					htmlFor: "language",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: language,
						onValueChange: setLang,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							id: "language",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: (data?.languages ?? [{
							code: "en-IN",
							label: "English (India)",
							enabled: true
						}]).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: l.code,
							children: l.label
						}, l.code)) })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					size: "lg",
					className: "w-full",
					disabled: busy,
					children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						"aria-hidden": "true",
						className: "animate-spin"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { "aria-hidden": "true" }), busy ? "Creating account…" : "Create account"]
				})
			]
		})
	});
}
//#endregion
export { RegisterPage as component };
