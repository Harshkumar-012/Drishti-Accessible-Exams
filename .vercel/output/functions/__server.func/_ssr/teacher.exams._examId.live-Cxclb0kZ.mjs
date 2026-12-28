import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { It as Activity, Pt as ArrowLeft, d as TimerReset, pt as Clock } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, o as EmptyState, p as StatCard, t as Button, u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { m as grantExtension } from "./teacher.functions-BitVZgCN.mjs";
import { a as liveQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { a as formatClock } from "./timer-v__NwtNy.mjs";
import { t as Route } from "./teacher.exams._examId.live-CfNryd91.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams._examId.live-Cxclb0kZ.js
var import_jsx_runtime = require_jsx_runtime();
function LivePage() {
	const { examId } = Route.useParams();
	const { data } = useSuspenseQuery(liveQuery(examId));
	const queryClient = useQueryClient();
	const extend = useServerFn(grantExtension);
	const grant = useMutation({
		mutationFn: (v) => extend({ data: {
			attemptId: v.attemptId,
			minutes: v.minutes
		} }),
		onSuccess: async (_, v) => {
			await queryClient.invalidateQueries({ queryKey: [
				"teacher",
				"live",
				examId
			] });
			toast.success(`${v.minutes} extra minutes given to ${v.student}`);
		},
		onError: (e) => toast.error(errorMessage(e, "Extra time could not be granted."))
	});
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
			title: "Live progress",
			description: "Updates every 5 seconds. Only progress is shown: no camera, no screen recording, and assistive technology is never flagged."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Activity,
					label: "Taking the exam now",
					value: data.live.length,
					tone: "primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Clock,
					label: "Submitted",
					value: data.submitted,
					tone: "navy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: TimerReset,
					label: "Questions in exam",
					value: data.totalQuestions,
					tone: "success"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-6",
			children: !data.live.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: Activity,
				title: "Nobody is taking this exam right now",
				description: "Students appear here the moment they start. This page keeps checking."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-4 lg:grid-cols-2",
				children: data.live.map((a) => {
					const left = Math.max(0, Math.round((a.deadlineMs - data.serverNowMs) / 1e3));
					const pct = data.totalQuestions ? Math.round(a.answered / data.totalQuestions * 100) : 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-bold",
									children: a.student
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "rounded-xl bg-navy px-3 py-1 font-display text-lg font-extrabold tabular-nums text-navy-foreground",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "sr-only",
											children: "Time left: "
										}),
										formatClock(left),
										a.paused && " · paused"
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-muted-foreground",
								children: [
									"On question ",
									a.currentQuestion,
									" · answered ",
									a.answered,
									" of ",
									data.totalQuestions,
									a.extraTimePercent ? ` · ${a.extraTimePercent}% extra time` : "",
									a.extensionMinutes ? ` · +${a.extensionMinutes} min granted` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 h-3 overflow-hidden rounded-full bg-muted",
								role: "progressbar",
								"aria-label": `${a.student} progress`,
								"aria-valuemin": 0,
								"aria-valuemax": 100,
								"aria-valuenow": pct,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "h-full bg-primary",
									style: { width: `${pct}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: a.lastSeenSeconds < 40 ? "Connected" : `Last contact ${Math.round(a.lastSeenSeconds / 60)} min ago. Answers given so far are saved.`
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [
									5,
									10,
									15
								].map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "outline",
									size: "sm",
									disabled: grant.isPending,
									onClick: () => grant.mutate({
										attemptId: a.id,
										minutes: m,
										student: a.student
									}),
									"aria-label": `Give ${a.student} ${m} extra minutes`,
									children: [
										"+",
										m,
										" min"
									]
								}, m))
							})
						]
					}, a.id);
				})
			})
		})
	] });
}
//#endregion
export { LivePage as component };
