import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { mt as ClipboardList } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, m as StatusBadge, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as TableHead, i as TableCell, n as TableBody, o as TableHeader, r as TableCaption, s as TableRow, t as Table } from "./table-CCBfDbqs.mjs";
import { S as setExamStatus } from "./teacher.functions-BitVZgCN.mjs";
import { n as adminExamsQuery } from "./teacher-queries-DqLyjhgP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.exams-PHTc1Aqc.js
var import_jsx_runtime = require_jsx_runtime();
function AdminExams() {
	const { data } = useSuspenseQuery(adminExamsQuery);
	const queryClient = useQueryClient();
	const setStatus = useServerFn(setExamStatus);
	const status = useMutation({
		mutationFn: (v) => setStatus({ data: v }),
		onSuccess: async (_, v) => {
			await queryClient.invalidateQueries({ queryKey: ["admin"] });
			await queryClient.invalidateQueries({ queryKey: ["teacher"] });
			toast.success(v.status === "closed" ? "Examination closed" : "Examination published");
		},
		onError: (e) => toast.error(errorMessage(e, "The status could not be changed."))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Examination management",
		description: "Every examination from every teacher. Open one to edit it, watch it live or see its results."
	}), !data.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
		icon: ClipboardList,
		title: "No examinations yet",
		description: "Examinations appear here when teachers create them."
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto rounded-2xl border border-border bg-card shadow-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCaption, {
				className: "sr-only",
				children: "Examinations"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Examination"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Teacher"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Status"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Questions"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Attempts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: "Average"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
					scope: "col",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Actions"
					})
				})
			] }) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
				className: "text-base",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableHead, {
						scope: "row",
						className: "text-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-semibold",
							children: e.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-sm font-normal text-muted-foreground",
							children: [
								e.subject,
								" · ",
								e.mode === "practice" ? "practice" : "exam",
								" · ",
								e.durationMinutes,
								" min · ",
								formatDate(e.createdAt)
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: e.teacher }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: e.status }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: e.questions }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableCell, { children: [e.attempts, e.live ? ` (${e.live} live)` : ""] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: e.average !== null ? `${e.average}%` : "—" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-end gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/teacher/exams/$examId",
									params: { examId: e.id },
									"aria-label": `Open ${e.title}`,
									children: "Open"
								})
							}),
							e.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								disabled: status.isPending,
								onClick: () => status.mutate({
									id: e.id,
									status: "closed"
								}),
								"aria-label": `Close ${e.title}`,
								children: "Close"
							}),
							e.status === "closed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								size: "sm",
								variant: "outline",
								disabled: status.isPending,
								onClick: () => status.mutate({
									id: e.id,
									status: "published"
								}),
								"aria-label": `Reopen ${e.title}`,
								children: "Reopen"
							})
						]
					}) })
				]
			}, e.id)) })
		] })
	})] });
}
//#endregion
export { AdminExams as component };
