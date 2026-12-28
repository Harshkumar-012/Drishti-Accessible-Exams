import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, V as Medal, k as Percent, m as Sparkles, mt as ClipboardList, n as Volume2, s as Trophy } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, m as StatusBadge, o as EmptyState, p as StatCard, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { f as usePageSummary, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as historyQuery, i as getRecommendations } from "./queries-C338C8g7.mjs";
import { t as PerformanceCharts } from "./performance-charts-EYyfq6Fd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/results.index-Ctnkgvgt.js
var import_jsx_runtime = require_jsx_runtime();
function ResultsPage() {
	const { data } = useSuspenseQuery(historyQuery);
	const { speak } = useVoice();
	const recommend = useServerFn(getRecommendations);
	const a = data.analytics;
	const latest = data.attempts.slice(0, 4);
	const advice = useMutation({
		mutationFn: () => recommend(),
		onSuccess: (r) => void speak(`${r.summary} ${r.recommendations.map((x) => `${x.topic}: ${x.advice} ${x.practice}`).join(" ")}`),
		onError: (e) => {
			const message = errorMessage(e, "Study advice is not available right now.");
			toast.error(message);
			speak(message);
		}
	});
	const summary = a.completed ? `Results. You have ${a.completed} marked ${a.completed === 1 ? "exam" : "exams"}. Average ${a.average} percent, best ${a.best} percent. ${a.subjects.map((s) => `${s.subject}: ${s.average} percent`).join(". ")}. ${a.weakTopics.length ? `Topics to practise: ${a.weakTopics.slice(0, 4).map((t) => t.topic).join(", ")}.` : "No weak topics found."} ${latest[0] ? `Your latest result is ${latest[0].title}${latest[0].percentage !== null ? `, ${latest[0].percentage} percent` : ", not published yet"}.` : ""}` : "Results. You have no marked exams yet. Complete an exam or a practice set to see your results here.";
	usePageSummary(summary);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Results",
		description: "Your marks, how you are doing in each subject, and what to practise next.",
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: "outline",
			onClick: () => void speak(summary, { force: true }),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { "aria-hidden": "true" }), " Read my results"]
		})
	}), !data.attempts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		icon: Trophy,
		title: "No results yet",
		description: "After you submit an exam or a practice set, your marks and progress appear here.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/exams",
				children: "Go to exams"
			})
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-label": "Summary",
			className: "grid gap-4 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: ClipboardList,
					label: "Marked exams",
					value: a.completed,
					tone: "navy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Percent,
					label: "Average score",
					value: a.completed ? `${a.average}%` : "—",
					tone: "success"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Medal,
					label: "Best score",
					value: a.completed ? `${a.best}%` : "—",
					tone: "warning"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "latest-heading",
			className: "mt-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "latest-heading",
					className: "mb-4 text-2xl font-bold",
					children: "Latest results"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-3 lg:grid-cols-2",
					children: latest.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-lg font-bold",
									children: r.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										r.subject,
										" · ",
										formatDate(r.submittedAt)
									]
								})]
							}),
							r.visible ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-display text-2xl font-extrabold text-primary",
								children: [r.percentage, "%"]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								status: "pending",
								label: "Not published"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/results/$attemptId",
									params: { attemptId: r.id },
									"aria-label": `Details for ${r.title}`,
									children: "Details"
								})
							})
						]
					}, r.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "link",
					className: "mt-2 px-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/history",
						children: "See full exam history"
					})
				})
			]
		}),
		a.completed > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "charts-heading",
			className: "mt-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "charts-heading",
				className: "mb-4 text-2xl font-bold",
				children: "Performance"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerformanceCharts, { analytics: a })]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "advice-heading",
			className: "mt-8 rounded-3xl border border-border bg-card p-6 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-start justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "advice-heading",
						className: "text-2xl font-bold",
						children: "Personal study advice"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-muted-foreground",
						children: "AI looks at your weakest topics and suggests how to practise them without relying on sight."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						disabled: advice.isPending,
						onClick: () => advice.mutate(),
						children: [advice.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							"aria-hidden": "true",
							className: "animate-spin"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { "aria-hidden": "true" }), advice.isPending ? "Preparing advice…" : advice.data ? "Refresh advice" : "Get study advice"]
					})]
				}),
				a.weakTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					"aria-label": "Weak topics",
					className: "mt-4 flex flex-wrap gap-2",
					children: a.weakTopics.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-full bg-accent px-4 py-1.5 font-semibold text-accent-foreground",
						children: [
							t.topic,
							" (",
							t.subject,
							") · ",
							t.accuracy,
							"%"
						]
					}, `${t.subject}-${t.topic}`))
				}),
				advice.data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					role: "status",
					className: "mt-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-lg",
						children: advice.data.summary
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
						className: "mt-4 grid gap-3 md:grid-cols-2",
						children: advice.data.recommendations.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl bg-muted p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "text-lg font-bold",
									children: r.topic
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1",
									children: r.advice
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 font-semibold text-primary",
									children: ["Try this: ", r.practice]
								})
							]
						}, r.topic))
					})]
				})
			]
		})
	] })] });
}
//#endregion
export { ResultsPage as component };
