import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { $ as KeyRound, K as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { i as TextField } from "./form-field-DS06P0Sd.mjs";
import { t as AuthLayout } from "./auth-layout-CO60hRH6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-C36dbHiS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GUIDE = "Choose a new password page. Enter a new password of at least eight characters, enter it again to confirm, and press Enter.";
function ResetPage() {
	const navigate = useNavigate();
	const { speak } = useVoice();
	const [state, setState] = (0, import_react.useState)("checking");
	const [password, setPassword] = (0, import_react.useState)("");
	const [confirm, setConfirm] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const isRecovery = window.location.hash.includes("type=recovery") || new URLSearchParams(window.location.search).get("type") === "recovery";
		const { data } = supabase.auth.onAuthStateChange((event) => {
			if (event === "PASSWORD_RECOVERY") setState("ready");
		});
		supabase.auth.getSession().then(({ data: s }) => {
			setState((prev) => prev === "ready" ? prev : s.session && isRecovery ? "ready" : isRecovery ? "checking" : "invalid");
		});
		const timer = window.setTimeout(() => setState((prev) => prev === "checking" ? "invalid" : prev), 6e3);
		return () => {
			data.subscription.unsubscribe();
			window.clearTimeout(timer);
		};
	}, []);
	const onSubmit = async (e) => {
		e.preventDefault();
		const errs = {};
		if (password.length < 8) errs["password"] = "The password needs at least 8 characters";
		if (confirm !== password) errs["confirm"] = "The two passwords do not match";
		setErrors(errs);
		if (Object.keys(errs).length) {
			speak(`Please fix: ${Object.values(errs).join(". ")}`);
			return;
		}
		setBusy(true);
		const { error } = await supabase.auth.updateUser({ password });
		setBusy(false);
		if (error) {
			const message = error.message.toLowerCase().includes("different") ? "Choose a password you have not used before." : "The password could not be changed. Request a new reset link and try again.";
			setErrors({ form: message });
			speak(message);
			return;
		}
		speak("Password changed. Opening your dashboard.");
		navigate({
			to: "/dashboard",
			replace: true
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthLayout, {
		title: "Choose a new password",
		subtitle: "Pick something you have not used before.",
		guide: GUIDE,
		children: [
			state === "checking" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "status",
				className: "flex items-center gap-2 text-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					"aria-hidden": "true",
					className: "animate-spin"
				}), " Checking your reset link…"]
			}),
			state === "invalid" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "rounded-2xl border border-border bg-card p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-lg",
					children: "This reset link is missing or has expired."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/forgot-password",
						children: "Request a new link"
					})
				})]
			}),
			state === "ready" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => void onSubmit(e),
				noValidate: true,
				className: "space-y-5",
				children: [
					errors["form"] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive",
						children: errors["form"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "New password",
						type: "password",
						autoComplete: "new-password",
						required: true,
						spoken: true,
						hint: "At least 8 characters.",
						value: password,
						onChange: (e) => setPassword(e.target.value),
						error: errors["password"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Confirm new password",
						type: "password",
						autoComplete: "new-password",
						required: true,
						spoken: true,
						value: confirm,
						onChange: (e) => setConfirm(e.target.value),
						error: errors["confirm"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						size: "lg",
						className: "w-full",
						disabled: busy,
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							"aria-hidden": "true",
							className: "animate-spin"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyRound, { "aria-hidden": "true" }), busy ? "Saving…" : "Save new password"]
					})
				]
			})
		]
	});
}
//#endregion
export { ResetPage as component };
