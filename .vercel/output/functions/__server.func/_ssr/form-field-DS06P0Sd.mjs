import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { g as cn, s as FieldError } from "./ui-bits-DzUZPA8w.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { n as Label, t as Input } from "./label-CAwhmD-q.mjs";
import { t as Textarea } from "./textarea-SHfV00Hn.mjs";
import { n as SwitchThumb, t as Switch$1 } from "../_libs/radix-ui__react-switch.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/form-field-DS06P0Sd.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Switch = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
	className: cn("peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input", className),
	...props,
	ref,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: cn("pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0") })
}));
Switch.displayName = Switch$1.displayName;
function TextField({ label, error, hint, spoken, id: givenId, ...props }) {
	const auto = (0, import_react.useId)();
	const id = givenId ?? auto;
	const { speak } = useVoice();
	const describedBy = [error ? `${id}-error` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
			htmlFor: id,
			className: "mb-1.5 block text-base font-semibold",
			children: [label, props.required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-destructive",
				"aria-hidden": "true",
				children: " *"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
			id,
			"aria-invalid": error ? true : void 0,
			...describedBy ? { "aria-describedby": describedBy } : {},
			...props,
			onFocus: (e) => {
				if (spoken) speak(`${label}${hint ? `. ${hint}` : ""}`);
				props.onFocus?.(e);
			}
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-hint`,
			className: "mt-1.5 text-sm text-muted-foreground",
			children: hint
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
			id: `${id}-error`,
			message: error
		})
	] });
}
function TextAreaField({ label, error, hint, id: givenId, ...props }) {
	const auto = (0, import_react.useId)();
	const id = givenId ?? auto;
	const describedBy = [error ? `${id}-error` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
			htmlFor: id,
			className: "mb-1.5 block text-base font-semibold",
			children: [label, props.required && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-destructive",
				"aria-hidden": "true",
				children: " *"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
			id,
			"aria-invalid": error ? true : void 0,
			...describedBy ? { "aria-describedby": describedBy } : {},
			...props
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-hint`,
			className: "mt-1.5 text-sm text-muted-foreground",
			children: hint
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldError, {
			id: `${id}-error`,
			message: error
		})
	] });
}
function Field({ label, htmlFor, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor,
			className: "mb-1.5 block text-base font-semibold",
			children: label
		}),
		children,
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1.5 text-sm text-muted-foreground",
			children: hint
		})
	] });
}
/** Collects the first message per field from a failed zod parse. */
function fieldErrors(issues) {
	const out = {};
	for (const issue of issues) {
		const key = String(issue.path[0] ?? "form");
		if (!out[key]) out[key] = issue.message;
	}
	return out;
}
function ToggleRow({ label, description, checked, onChange }) {
	const id = (0, import_react.useId)();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center justify-between gap-4 rounded-xl border border-border p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor: id,
			className: "text-base font-semibold",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			id: `${id}-d`,
			className: "text-sm text-muted-foreground",
			children: description
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
			id,
			checked,
			onCheckedChange: onChange,
			"aria-describedby": `${id}-d`,
			className: "scale-125"
		})]
	});
}
//#endregion
export { ToggleRow as a, TextField as i, Switch as n, fieldErrors as o, TextAreaField as r, Field as t };
