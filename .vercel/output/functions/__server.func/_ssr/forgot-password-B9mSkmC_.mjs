import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { H as Mail, K as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { o as string } from "../_libs/zod.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { i as TextField } from "./form-field-DS06P0Sd.mjs";
import { t as AuthLayout } from "./auth-layout-CO60hRH6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/forgot-password-B9mSkmC_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GUIDE = "Forgot password page. Enter the email address of your account and press Enter. We will email you a link to choose a new password.";
function ForgotPage() {
	const { speak } = useVoice();
	const [email, setEmail] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const onSubmit = async (e) => {
		e.preventDefault();
		const parsed = string().trim().email().safeParse(email);
		if (!parsed.success) {
			setError("Enter a valid email address");
			speak("Enter a valid email address.");
			return;
		}
		setError("");
		setBusy(true);
		const { error: err } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${window.location.origin}/reset-password` });
		setBusy(false);
		if (err) {
			setError("The reset email could not be sent. Please wait a minute and try again.");
			speak("The reset email could not be sent. Please wait a minute and try again.");
			return;
		}
		setSent(true);
		speak("If an account exists for that address, a reset link is on its way. Check your email.");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthLayout, {
		title: "Forgot your password?",
		subtitle: "We will email you a link to choose a new one.",
		guide: GUIDE,
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/auth",
			className: "font-semibold text-primary underline underline-offset-4",
			children: "Back to sign in"
		}),
		children: sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			role: "status",
			className: "rounded-2xl border border-border bg-card p-6 text-lg",
			children: [
				"If an account exists for ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: email }),
				", a reset link is on its way. Open the link in that email to choose a new password."
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: (e) => void onSubmit(e),
			noValidate: true,
			className: "space-y-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
				label: "Email address",
				type: "email",
				autoComplete: "email",
				required: true,
				spoken: true,
				value: email,
				onChange: (e) => setEmail(e.target.value),
				error
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				size: "lg",
				className: "w-full",
				disabled: busy,
				children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					"aria-hidden": "true",
					className: "animate-spin"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { "aria-hidden": "true" }), busy ? "Sending…" : "Send reset link"]
			})]
		})
	});
}
//#endregion
export { ForgotPage as component };
