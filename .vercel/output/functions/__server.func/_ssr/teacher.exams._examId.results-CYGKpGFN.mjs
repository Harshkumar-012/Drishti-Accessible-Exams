import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { B as Megaphone, Et as ChartColumn, Pt as ArrowLeft, ut as Download } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, m as StatusBadge, o as EmptyState, p as StatCard, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as TableHead, i as TableCell, n as TableBody, o as TableHeader, r as TableCaption, s as TableRow, t as Table } from "./table-CCBfDbqs.mjs";
import { n as toCsv, t as downloadText } from "./download-BwUWV7AX.mjs";
import { _ as publishResults } from "./teacher.functions-BitVZgCN.mjs";
import { i as examResultsQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { n as chartAxis, r as chartTooltip, t as ChartFigure } from "./chart-figure-S5A4JF2C.mjs";
import { a as XAxis, c as Bar, d as ResponsiveContainer, f as Tooltip, i as YAxis, n as BarChart, s as CartesianGrid } from "../_libs/recharts+[...].mjs";
import { t as Route } from "./teacher.exams._examId.results-kymTTBWc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams._examId.results-CYGKpGFN.js
var import_jsx_runtime = require_jsx_runtime();
function ResultsPage() {
	const { examId } = Route.useParams();
	const { data } = useSuspenseQuery(examResultsQuery(examId));
	const queryClient = useQueryClient();
	const publish = useServerFn(publishResults);
	const toggle = useMutation({
		mutationFn: (published) => publish({ data: {
			id: examId,
			published
		} }),
		onSuccess: async (_, published) => {
			await queryClient.invalidateQueries({ queryKey: ["teacher"] });
			toast.success(published ? "Results published. Students were notified." : "Results withdrawn");
		},
		onError: (e) => toast.error(errorMessage(e, "Results could not be published."))
	});
	const report = () => {
		const rows = [
			[
				"Student",
				"Email",
				"Submitted",
				"Score",
				"Out of",
				"Percentage",
				"Status"
			],
			...data.attempts.map((a) => [
				a.student,
				a.email,
				formatDate(a.submittedAt, true),
				a.score,
				a.maxScore,
				a.percentage,
				a.needsReview ? "Awaiting review" : "Marked"
			]),
			[],
			[
				"Question",
				"Topic",
				"Type",
				"Answered",
				"Correct",
				"Accuracy %"
			],
			...data.questions.map((q) => [
				`Q${q.number}. ${q.text}`,
				q.topic,
				q.type,
				q.answered,
				q.correct,
				q.accuracy
			])
		];
		downloadText(`drishti-${data.exam.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-results.csv`, toCsv(rows), "text/csv;charset=utf-8");
	};
	const objective = data.questions.filter((q) => q.accuracy !== null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "link",
			className: "mb-2 px-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/teacher/exams/$examId",
				params: { examId },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { "aria-hidden": "true" }),
					" ",
					data.exam.title
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Results",
			description: data.exam.resultsPublished ? "Results are published. Students can see their marks." : data.exam.showResultInstantly || data.exam.mode === "practice" ? "Students see their marks as soon as they submit." : "Students cannot see marks until you publish the results.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				disabled: !data.attempts.length,
				onClick: report,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { "aria-hidden": "true" }), " Download report"]
			}), data.exam.resultsPublished ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "outline",
				disabled: toggle.isPending,
				onClick: () => toggle.mutate(false),
				children: "Withdraw results"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				disabled: toggle.isPending || !data.attempts.length,
				onClick: () => toggle.mutate(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { "aria-hidden": "true" }), " Publish results"]
			})] })
		}),
		!data.attempts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: ChartColumn,
			title: "No submissions yet",
			description: "Results appear here as students submit the exam."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: ChartColumn,
						label: "Submissions",
						value: data.summary.attempts,
						tone: "navy"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: ChartColumn,
						label: "Average",
						value: `${data.summary.average}%`,
						tone: "success"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: ChartColumn,
						label: "Highest / lowest",
						value: `${data.summary.highest}% / ${data.summary.lowest}%`,
						tone: "primary"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
						icon: ChartColumn,
						label: "Waiting for review",
						value: data.summary.pendingReview,
						tone: "warning"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCaption, {
						className: "sr-only",
						children: "Student results"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Student"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Submitted"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Score"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Status"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "Actions"
							})
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.attempts.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: "text-base",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableHead, {
								scope: "row",
								className: "text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-semibold",
									children: a.student
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-normal text-muted-foreground",
									children: a.email
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: formatDate(a.submittedAt, true) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
								className: "font-semibold",
								children: [
									a.score,
									" / ",
									a.maxScore,
									" (",
									a.percentage,
									"%)"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: a.needsReview ? "submitted" : "graded" }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: a.needsReview ? "default" : "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/teacher/review/$attemptId",
									params: { attemptId: a.id },
									"aria-label": `${a.needsReview ? "Review" : "View"} answers of ${a.student}`,
									children: a.needsReview ? "Review answers" : "View answers"
								})
							}) })
						]
					}, a.id)) })
				] })
			}),
			objective.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
					title: "Correct answers per question",
					summary: "Share of students who answered each objective question correctly.",
					columns: [
						"Question",
						"Topic",
						"Correct",
						"Accuracy"
					],
					rows: objective.map((q) => [
						`Q${q.number}. ${q.text}`,
						q.topic,
						`${q.correct} of ${data.summary.attempts}`,
						`${q.accuracy}%`
					]),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
							data: objective.map((q) => ({
								name: `Q${q.number}`,
								accuracy: q.accuracy
							})),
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
									dataKey: "name",
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									domain: [0, 100],
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									...chartTooltip,
									formatter: (v) => [`${v}%`, "Correct"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "accuracy",
									fill: "var(--chart-1)",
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
				})
			})
		] })
	] });
}
//#endregion
export { ResultsPage as component };
