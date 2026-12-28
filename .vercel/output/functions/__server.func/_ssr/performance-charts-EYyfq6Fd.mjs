import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { n as chartAxis, r as chartTooltip, t as ChartFigure } from "./chart-figure-S5A4JF2C.mjs";
import { a as XAxis, c as Bar, d as ResponsiveContainer, f as Tooltip, i as YAxis, n as BarChart, o as Line, r as LineChart, s as CartesianGrid } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/performance-charts-EYyfq6Fd.js
var import_jsx_runtime = require_jsx_runtime();
function PerformanceCharts({ analytics }) {
	const trend = analytics.trend.map((t, i) => ({
		...t,
		n: `#${i + 1}`
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5 xl:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
				title: "Score trend",
				summary: "Percentage in each completed exam, oldest first.",
				columns: [
					"Exam",
					"Date",
					"Score"
				],
				rows: analytics.trend.map((t) => [
					t.label,
					formatDate(t.date),
					`${t.percentage}%`
				]),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
						data: trend,
						margin: {
							top: 10,
							right: 12,
							bottom: 0,
							left: -16
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
								stroke: "var(--border)",
								strokeDasharray: "4 4",
								vertical: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "n",
								...chartAxis
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								domain: [0, 100],
								...chartAxis
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
								...chartTooltip,
								labelFormatter: (_, p) => p[0]?.payload?.label ?? "",
								formatter: (v) => [`${v}%`, "Score"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
								type: "monotone",
								dataKey: "percentage",
								stroke: "var(--chart-1)",
								strokeWidth: 3,
								dot: {
									r: 5,
									fill: "var(--chart-1)"
								},
								isAnimationActive: false
							})
						]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
				title: "Subject-wise performance",
				summary: "Average percentage per subject.",
				columns: [
					"Subject",
					"Exams",
					"Average"
				],
				rows: analytics.subjects.map((s) => [
					s.subject,
					s.exams,
					`${s.average}%`
				]),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
					width: "100%",
					height: "100%",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
						data: analytics.subjects,
						margin: {
							top: 10,
							right: 12,
							bottom: 0,
							left: -16
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
								stroke: "var(--border)",
								strokeDasharray: "4 4",
								vertical: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
								dataKey: "subject",
								...chartAxis
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
								domain: [0, 100],
								...chartAxis
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
								...chartTooltip,
								formatter: (v) => [`${v}%`, "Average"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
								dataKey: "average",
								fill: "var(--chart-2)",
								radius: [
									8,
									8,
									0,
									0
								],
								isAnimationActive: false
							})
						]
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "xl:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
					title: "Accuracy by topic",
					summary: "Share of objective questions answered correctly in each topic, weakest first.",
					columns: [
						"Topic",
						"Subject",
						"Correct",
						"Accuracy"
					],
					rows: analytics.topics.map((t) => [
						t.topic,
						t.subject,
						`${t.correct} of ${t.total}`,
						`${t.accuracy}%`
					]),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
							data: analytics.topics,
							layout: "vertical",
							margin: {
								top: 4,
								right: 16,
								bottom: 0,
								left: 40
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "var(--border)",
									strokeDasharray: "4 4",
									horizontal: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									type: "number",
									domain: [0, 100],
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									type: "category",
									dataKey: "topic",
									width: 110,
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									...chartTooltip,
									formatter: (v) => [`${v}%`, "Accuracy"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "accuracy",
									fill: "var(--chart-1)",
									radius: [
										0,
										8,
										8,
										0
									],
									isAnimationActive: false
								})
							]
						})
					})
				})
			})
		]
	});
}
//#endregion
export { PerformanceCharts as t };
