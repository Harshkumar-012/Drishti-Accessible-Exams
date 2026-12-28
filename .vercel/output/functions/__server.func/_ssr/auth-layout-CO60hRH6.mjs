import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as Volume2 } from "../_libs/lucide-react.mjs";
import { l as Logo, t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { n as VoiceDock } from "./voice-panel-CHggHvg8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-layout-CO60hRH6.js
var import_jsx_runtime = require_jsx_runtime();
function AuthLayout({ title, subtitle, guide, children, footer }) {
	const { speak } = useVoice();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid min-h-screen lg:grid-cols-[1fr_1.1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden flex-col justify-between bg-hero p-10 text-navy-foreground lg:flex",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					"aria-label": "DRISHTI home",
					className: "w-fit rounded-lg",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { onDark: true })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-4xl font-extrabold leading-tight",
					children: "Every student deserves an equal opportunity."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-md text-lg text-navy-foreground/85",
					children: "Listen to each question, answer by voice or keyboard, and submit your exam without sighted help."
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-navy-foreground/75",
					children: "Works with screen readers, braille displays and the keyboard alone."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			id: "main",
			className: "flex flex-col justify-center px-5 py-10 sm:px-10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto w-full max-w-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						"aria-label": "DRISHTI home",
						className: "mb-8 inline-block rounded-lg lg:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-3xl font-extrabold",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted-foreground",
						children: subtitle
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "secondary",
						className: "mt-4",
						onClick: () => void speak(guide, { force: true }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { "aria-hidden": "true" }), "Read this page aloud"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceDock, { className: "mt-5" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6",
						children
					}),
					footer && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 text-base text-muted-foreground",
						children: footer
					})
				]
			})
		})]
	});
}
//#endregion
export { AuthLayout as t };
