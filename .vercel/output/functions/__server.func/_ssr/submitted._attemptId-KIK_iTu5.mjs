import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { X as LayoutDashboard, bt as CircleCheck, s as Trophy } from "../_libs/lucide-react.mjs";
import { t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { f as usePageSummary } from "./voice-provider-JiRZD6_l.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { n as gradeLabel } from "./scoring-CzZzEaKf.mjs";
import { o as resultQuery } from "./queries-C338C8g7.mjs";
import { t as Route } from "./submitted._attemptId-BgWMA14T.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/submitted._attemptId-KIK_iTu5.js
var import_jsx_runtime = require_jsx_runtime();
function SubmittedPage() {
	const { attemptId } = Route.useParams();
	const { data } = useSuspenseQuery(resultQuery(attemptId));
	if (!data.ready) return null;
	const scoreLine = data.visible ? `You scored ${data.score} out of ${data.maxScore}, which is ${data.percentage} percent. ${gradeLabel(data.percentage ?? 0)}.${data.needsReview ? " Written answers are still waiting for your teacher, so this score may rise." : ""}` : "Your result will be announced after your teacher reviews the answers. You will receive a notification.";
	usePageSummary(`Submission confirmed. ${data.exam.title} was submitted. You answered ${data.answered} of ${data.total} questions. ${scoreLine} Say open results to hear the details, or open dashboard to go back.`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Submission confirmed",
			title: "Your exam was submitted",
			description: data.exam.title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
					"aria-hidden": "true",
					className: "size-14 text-success"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-xl font-semibold",
					children: "All of your saved answers were recorded."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-5 grid grid-cols-2 gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Questions answered"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
							className: "font-display text-2xl font-extrabold",
							children: [
								data.answered,
								" of ",
								data.total
							]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Submitted"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "text-lg font-semibold",
							children: formatDate(data.submittedAt, true)
						})] }),
						data.visible && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Score"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
							className: "font-display text-2xl font-extrabold",
							children: [
								data.score,
								" / ",
								data.maxScore
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Percentage"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dd", {
							className: "font-display text-2xl font-extrabold",
							children: [data.percentage, "%"]
						})] })] })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "mt-5 rounded-xl bg-muted p-4 text-lg",
					children: scoreLine
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/results/$attemptId",
							params: { attemptId },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, { "aria-hidden": "true" }),
								" ",
								data.visible ? "View detailed result" : "View submission"
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "lg",
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/dashboard",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, { "aria-hidden": "true" }), " Back to dashboard"]
						})
					})]
				})
			]
		})]
	});
}
//#endregion
export { SubmittedPage as component };
