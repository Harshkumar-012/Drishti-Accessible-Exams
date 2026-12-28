import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { rt as GraduationCap, ut as Download } from "../_libs/lucide-react.mjs";
import { c as LoadingBlock, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { i as useQuery, r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { a as TableHead, i as TableCell, n as TableBody, o as TableHeader, r as TableCaption, s as TableRow, t as Table } from "./table-CCBfDbqs.mjs";
import { n as toCsv, t as downloadText } from "./download-BwUWV7AX.mjs";
import { d as getStudentDetail } from "./teacher.functions-BitVZgCN.mjs";
import { c as studentsQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { a as DialogHeader, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CgrSa5uA.mjs";
import { t as PerformanceCharts } from "./performance-charts-EYyfq6Fd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.students-Cx2LOlIx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function StudentsPage() {
	const { data } = useSuspenseQuery(studentsQuery);
	const [open, setOpen] = (0, import_react.useState)(null);
	const detail = useServerFn(getStudentDetail);
	const { data: one, isLoading } = useQuery({
		queryKey: [
			"teacher",
			"student",
			open
		],
		queryFn: () => detail({ data: { id: open ?? "" } }),
		enabled: !!open
	});
	const report = () => downloadText("drishti-student-performance.csv", toCsv([[
		"Student",
		"Email",
		"Class",
		"Extra time %",
		"Exams",
		"Average %",
		"Best %",
		"Last exam"
	], ...data.students.map((s) => [
		s.name,
		s.email,
		s.grade,
		s.extraTimePercent,
		s.attempts,
		s.average,
		s.best,
		formatDate(s.lastAt)
	])]), "text/csv;charset=utf-8");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Student performance",
			description: "Students who have taken your exams, best average first.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				disabled: !data.students.length,
				onClick: report,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { "aria-hidden": "true" }), " Download report"]
			})
		}),
		!data.students.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: GraduationCap,
			title: "No results yet",
			description: "Students appear here after they submit one of your exams."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-x-auto rounded-2xl border border-border bg-card shadow-soft",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCaption, {
					className: "sr-only",
					children: "Student performance"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						scope: "col",
						children: "Student"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						scope: "col",
						children: "Exams"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						scope: "col",
						children: "Average"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						scope: "col",
						children: "Best"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						scope: "col",
						children: "Last exam"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
						scope: "col",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sr-only",
							children: "Actions"
						})
					})
				] }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.students.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
					className: "text-base",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableHead, {
							scope: "row",
							className: "text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-semibold",
								children: s.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block text-sm font-normal text-muted-foreground",
								children: [s.grade || s.email, s.extraTimePercent ? ` · ${s.extraTimePercent}% extra time` : ""]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: s.attempts }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, {
							className: "font-display text-lg font-extrabold text-primary",
							children: [s.average, "%"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [s.best, "%"] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: formatDate(s.lastAt) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							size: "sm",
							onClick: () => setOpen(s.id),
							"aria-label": `Performance details for ${s.name}`,
							children: "Details"
						}) })
					]
				}, s.id)) })
			] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!open,
			onOpenChange: (o) => !o && setOpen(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
				className: "max-h-[92vh] max-w-4xl overflow-y-auto",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-2xl",
					children: one?.name ?? "Student"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Performance across your exams, including weak topics." })] }), isLoading || !one ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingBlock, { label: "Loading performance" }) : one.analytics.completed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [one.analytics.weakTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "rounded-xl bg-muted p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-bold",
						children: "Weak topics: "
					}), one.analytics.weakTopics.map((t) => `${t.topic} (${t.accuracy}%)`).join(", ")]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PerformanceCharts, { analytics: one.analytics })] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground",
					children: "No marked attempts yet."
				})]
			})
		})
	] });
}
//#endregion
export { StudentsPage as component };
