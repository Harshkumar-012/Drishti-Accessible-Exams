import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { G as LogIn, K as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { c as normalizeSpokenEmail, d as spellOut, f as usePageSummary, i as LOGIN_HELP_HI, l as normalizeSpokenSecret, m as useVoiceHandler, p as useVoice, r as LOGIN_HELP } from "./voice-provider-JiRZD6_l.mjs";
import { a as object, o as string } from "../_libs/zod.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { i as TextField, o as fieldErrors } from "./form-field-DS06P0Sd.mjs";
import { t as AuthLayout } from "./auth-layout-CO60hRH6.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-BFewMRoI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var schema = object({
	email: string().trim().email("Enter a valid email address"),
	password: string().min(1, "Enter your password")
});
var GUIDE = "Sign in page. There are two fields: email address, then password. Press Tab to move between them and Enter to sign in. If you forgot your password, the forgot password link follows the sign in button. New students and teachers can create an account from the link at the end of the page. To sign in by voice, turn on voice mode, say enter username, then say your email address. Then say enter password, and finally say login.";
var DEMO = [
	{
		label: "Student",
		email: "student@drishti.demo",
		password: "Drishti@Stud1"
	},
	{
		label: "Teacher",
		email: "teacher@drishti.demo",
		password: "Drishti@Teach1"
	},
	{
		label: "Administrator",
		email: "admin@drishti.demo",
		password: "Drishti@Admin1"
	}
];
function AuthPage() {
	const navigate = useNavigate();
	const { speak, pick, captureNext } = useVoice();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [errors, setErrors] = (0, import_react.useState)({});
	const [busy, setBusy] = (0, import_react.useState)(false);
	usePageSummary(GUIDE);
	const latest = (0, import_react.useRef)({
		email,
		password
	});
	latest.current = {
		email,
		password
	};
	(0, import_react.useEffect)(() => {
		supabase.auth.getSession().then(({ data }) => {
			if (data.session) navigate({
				to: "/dashboard",
				replace: true
			});
		});
	}, [navigate]);
	const signIn = async (credentials) => {
		const parsed = schema.safeParse(credentials);
		if (!parsed.success) {
			const errs = fieldErrors(parsed.error.issues);
			setErrors(errs);
			speak(`Please fix: ${Object.values(errs).join(". ")}`);
			return;
		}
		setErrors({});
		setBusy(true);
		const { error } = await supabase.auth.signInWithPassword(parsed.data);
		setBusy(false);
		if (error) {
			const message = error.message.toLowerCase().includes("confirm") ? "Your email address is not confirmed yet. Open the confirmation link we emailed you, then sign in." : "The email or password is not correct. Please try again.";
			setErrors({ form: message });
			speak(message);
			return;
		}
		speak(pick("Signed in. Opening your dashboard.", "साइन इन हो गया। आपका डैशबोर्ड खुल रहा है।"));
		navigate({
			to: "/dashboard",
			replace: true
		});
	};
	useVoiceHandler((command) => {
		const cancelled = () => void speak(pick("Cancelled.", "रद्द किया गया।"));
		switch (command.type) {
			case "enter_email":
				document.getElementById("login-email")?.focus();
				captureNext((heard) => {
					const value = normalizeSpokenEmail(heard);
					setEmail(value);
					speak(pick(`Email entered: ${spellOut(value)}. Say enter password to continue, or enter username to try again.`, `ईमेल दर्ज हुआ: ${spellOut(value)}। आगे बढ़ने के लिए पासवर्ड दर्ज करें बोलें, या दोबारा कोशिश के लिए यूज़रनेम दर्ज करें बोलें।`));
				}, {
					lang: "en-IN",
					onCancel: cancelled
				});
				speak(pick("Say your email address now, for example: student at drishti dot demo. Or type it.", "अब अपना ईमेल पता बोलें, जैसे: student at drishti dot demo। या टाइप करें।"));
				return true;
			case "enter_password":
				document.getElementById("login-password")?.focus();
				captureNext((heard) => {
					setPassword(normalizeSpokenSecret(heard));
					speak(pick("Password entered. I will not repeat it. Say login to sign in.", "पासवर्ड दर्ज हो गया। मैं इसे नहीं दोहराऊंगी। साइन इन करने के लिए लॉगिन करें बोलें।"));
				}, {
					secret: true,
					lang: "en-IN",
					onCancel: cancelled
				});
				speak(pick("Password. Typing it is the most private way. If nobody can overhear you, say it now, and say capital before a capital letter. I will never repeat or show it. Say cancel to skip.", "पासवर्ड। टाइप करना सबसे सुरक्षित तरीका है। अगर कोई सुन नहीं रहा, तो अभी बोलें, और बड़े अक्षर से पहले capital बोलें। मैं इसे कभी नहीं दोहराऊंगी या दिखाऊंगी। छोड़ने के लिए रद्द करें बोलें।"));
				return true;
			case "login":
				signIn(latest.current);
				return true;
			case "open_login":
				speak(pick("You are on the sign in page. Say enter username to begin.", "आप साइन इन पेज पर हैं। शुरू करने के लिए यूज़रनेम दर्ज करें बोलें।"));
				return true;
			case "help":
				speak(pick(LOGIN_HELP, LOGIN_HELP_HI));
				return true;
			default: return false;
		}
	});
	const onSubmit = (e) => {
		e.preventDefault();
		signIn({
			email,
			password
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthLayout, {
		title: "Sign in",
		subtitle: "Welcome back. Sign in to continue to your exams.",
		guide: GUIDE,
		footer: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
			"New to DRISHTI?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/register",
				className: "font-semibold text-primary underline underline-offset-4",
				children: "Create an account"
			})
		] }),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit,
			noValidate: true,
			className: "space-y-5",
			children: [
				errors["form"] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive",
					children: errors["form"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					id: "login-email",
					label: "Email address",
					type: "email",
					autoComplete: "email",
					required: true,
					spoken: true,
					value: email,
					onChange: (e) => setEmail(e.target.value),
					error: errors["email"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
					id: "login-password",
					label: "Password",
					type: "password",
					autoComplete: "current-password",
					required: true,
					spoken: true,
					value: password,
					onChange: (e) => setPassword(e.target.value),
					error: errors["password"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "submit",
					size: "lg",
					className: "w-full",
					disabled: busy,
					children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
						"aria-hidden": "true",
						className: "animate-spin"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { "aria-hidden": "true" }), busy ? "Signing in…" : "Sign in"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/forgot-password",
					className: "font-semibold text-primary underline underline-offset-4",
					children: "Forgot your password?"
				}) })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "demo-heading",
			className: "mt-8 rounded-2xl border border-border bg-card p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "demo-heading",
					className: "text-base font-bold",
					children: "Demo accounts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Sign in with one press to explore each role."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-2 sm:grid-cols-3",
					children: DEMO.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						disabled: busy,
						onClick: () => void signIn(d),
						children: d.label
					}, d.label))
				})
			]
		})]
	});
}
//#endregion
export { AuthPage as component };
