import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as CardTitle, i as CardHeader, n as Card, r as CardContent } from "./ui-bits-DzUZPA8w.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/chart-figure-S5A4JF2C.js
var import_jsx_runtime = require_jsx_runtime();
/**
* A chart with a text alternative: the picture is hidden from assistive technology and the same
* numbers are offered as a real table, which screen readers and braille displays can read.
*/
function ChartFigure({ title, summary, columns, rows, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
		className: "shadow-soft",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardHeader, {
			className: "pb-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardTitle, {
				className: "text-lg",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: summary
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-hidden": "true",
			className: "h-64 w-full",
			children
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
			className: "mt-3 rounded-lg border border-border",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("summary", {
				className: "cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-primary",
				children: [
					"Show ",
					title.toLowerCase(),
					" as a table"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto px-3 pb-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "sr-only",
							children: title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: columns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "border-b border-border py-2 pr-4 font-semibold",
							children: c
						}, c)) }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: r.map((cell, j) => j === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "row",
							className: "border-b border-border py-2 pr-4 font-medium",
							children: cell
						}, j) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "border-b border-border py-2 pr-4",
							children: cell
						}, j)) }, i)) })
					]
				})
			})]
		})] })]
	});
}
var chartAxis = {
	stroke: "var(--muted-foreground)",
	fontSize: 13,
	tickLine: false
};
var chartTooltip = {
	contentStyle: {
		background: "var(--card)",
		border: "1px solid var(--border)",
		borderRadius: 12,
		color: "var(--foreground)"
	},
	cursor: {
		fill: "var(--accent)",
		opacity: .4
	}
};
//#endregion
export { chartAxis as n, chartTooltip as r, ChartFigure as t };
