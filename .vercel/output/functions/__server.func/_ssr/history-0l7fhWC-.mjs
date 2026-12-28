import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { nt as History } from "../_libs/lucide-react.mjs";
import { m as StatusBadge, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { f as usePageSummary } from "./voice-provider-JiRZD6_l.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { a as TableHead, i as TableCell, n as TableBody, o as TableHeader, r as TableCaption, s as TableRow, t as Table } from "./table-CCBfDbqs.mjs";
import { a as historyQuery } from "./queries-C338C8g7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/history-0l7fhWC-.js
var import_jsx_runtime = require_jsx_runtime();
function HistoryPage() {
	const { data } = useSuspenseQuery(historyQuery);
	usePageSummary(data.attempts.length ? `Exam history. ${data.attempts.length} submissions. ${data.attempts.slice(0, 6).map((a) => `${a.title}, ${formatDate(a.submittedAt)}, ${a.visible && a.percentage !== null ? `${a.percentage} percent` : "result not published"}`).join(". ")}.` : "Exam history. You have not submitted any exams yet.");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Exam history",
		description: "Every exam and practice set you have submitted, newest first."
	}), !data.attempts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		icon: History,
		title: "Nothing here yet",
		description: "Your submitted exams and practice sets will be listed here.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/exams",
				children: "Go to exams"
			})
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto rounded-2xl border border-border bg-card shadow-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCaption, {
				className: "sr-only",
				children: "Submitted exams and practice sets"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Exam"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Subject"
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
						className: "font-semibold text-foreground",
						children: [a.title, a.mode === "practice" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "ml-2 text-sm font-medium text-muted-foreground",
							children: "(practice)"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: a.subject }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: formatDate(a.submittedAt, true) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
						className: "font-semibold",
						children: a.visible && a.percentage !== null ? `${a.score} / ${a.maxScore} (${a.percentage}%)` : "Not published"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
						status: a.needsReview ? "submitted" : a.visible ? "graded" : "pending",
						label: a.needsReview ? "Under review" : a.visible ? "Marked" : "Awaiting result"
					}) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						size: "sm",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/results/$attemptId",
							params: { attemptId: a.id },
							"aria-label": `Details for ${a.title}`,
							children: "Details"
						})
					}) })
				]
			}, a.id)) })
		] })
	})] });
}
//#endregion
export { HistoryPage as component };
