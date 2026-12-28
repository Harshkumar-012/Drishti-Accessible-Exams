import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { W as LogOut, g as ShieldAlert, tt as Hourglass } from "../_libs/lucide-react.mjs";
import { t as Button, u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { f as usePageSummary } from "./voice-provider-JiRZD6_l.mjs";
import { r as useMe } from "./use-me-CGYLwQp1.mjs";
import { n as useSignOut } from "./app-shell-Y0bstojz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/account-status-CvFMMD_2.js
var import_jsx_runtime = require_jsx_runtime();
function AccountStatus() {
	const me = useMe();
	const signOut = useSignOut();
	const text = me.suspended ? "Your account is suspended. Please contact your school administrator." : "Your teacher account is waiting for approval. An administrator reviews new teacher accounts. You will be able to create exams as soon as it is approved. Sign in again later to check.";
	usePageSummary(text);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, { title: me.suspended ? "Account suspended" : "Waiting for approval" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-border bg-card p-6 shadow-soft",
			children: [
				me.suspended ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, {
					"aria-hidden": "true",
					className: "size-12 text-destructive"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hourglass, {
					"aria-hidden": "true",
					className: "size-12 text-primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-lg",
					children: text
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "outline",
					className: "mt-6",
					onClick: () => void signOut(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { "aria-hidden": "true" }), " Sign out"]
				})
			]
		})]
	});
}
//#endregion
export { AccountStatus as component };
