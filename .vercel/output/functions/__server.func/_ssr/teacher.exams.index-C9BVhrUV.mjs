import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { A as Pencil, Et as ChartColumn, It as Activity, mt as ClipboardList, ot as FilePlusCorner } from "../_libs/lucide-react.mjs";
import { m as StatusBadge, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { l as teacherDashboardQuery } from "./teacher-queries-DqLyjhgP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams.index-C9BVhrUV.js
var import_jsx_runtime = require_jsx_runtime();
function TeacherExams() {
	const { data } = useSuspenseQuery(teacherDashboardQuery);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "My exams",
		description: "Open an exam to edit its questions, assign students, watch it live or review results.",
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/teacher/exams/new",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlusCorner, { "aria-hidden": "true" }), " Create exam"]
			})
		})
	}), !data.exams.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		icon: ClipboardList,
		title: "No exams yet",
		description: "Create an exam, then add questions by hand, with AI, or from an uploaded question paper.",
		action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/teacher/exams/new",
				children: "Create exam"
			})
		})
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-4 lg:grid-cols-2",
		children: data.exams.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							status: e.mode,
							label: e.mode === "practice" ? "Practice" : "Exam"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: e.status }),
						e.resultsPublished && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
							status: "graded",
							label: "Results published"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "ml-auto text-sm text-muted-foreground",
							children: ["Created ", formatDate(e.createdAt)]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold",
					children: e.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-muted-foreground",
					children: [
						e.subject,
						" · ",
						e.durationMinutes,
						" minutes · ",
						e.questions,
						" questions"
					]
				})] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
					className: "grid grid-cols-4 gap-2 text-center",
					children: [
						["Attempts", e.attempts],
						["Live now", e.live],
						["To review", e.pendingReview],
						["Average", e.average !== null ? `${e.average}%` : "—"]
					].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-muted px-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs font-semibold text-muted-foreground",
							children: k
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-display text-xl font-extrabold",
							children: v
						})]
					}, k))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/teacher/exams/$examId",
								params: { examId: e.id },
								"aria-label": `Manage ${e.title}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { "aria-hidden": "true" }), " Manage"]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/teacher/exams/$examId/live",
								params: { examId: e.id },
								"aria-label": `Live progress for ${e.title}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { "aria-hidden": "true" }), " Live"]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/teacher/exams/$examId/results",
								params: { examId: e.id },
								"aria-label": `Results for ${e.title}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { "aria-hidden": "true" }), " Results"]
							})
						})
					]
				})
			]
		}, e.id))
	})] });
}
//#endregion
export { TeacherExams as component };
