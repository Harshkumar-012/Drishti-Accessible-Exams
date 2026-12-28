import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { b as ScrollText, ut as Download, y as Search } from "../_libs/lucide-react.mjs";
import { c as LoadingBlock, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { o as keepPreviousData } from "../_libs/tanstack__query-core.mjs";
import { i as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as Label, t as Input } from "./label-CAwhmD-q.mjs";
import { t as Route } from "./admin.activity-CnOUHw1q.mjs";
import { s as listAuditLogs } from "./admin.functions-CCuwaSzE.mjs";
import { a as TableHead, i as TableCell, n as TableBody, o as TableHeader, r as TableCaption, s as TableRow, t as Table } from "./table-CCBfDbqs.mjs";
import { n as toCsv, t as downloadText } from "./download-BwUWV7AX.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.activity-LvAmq_VC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ActivityPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const page = search.page ?? 1;
	const [term, setTerm] = (0, import_react.useState)(search.q ?? "");
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => {
			if (term !== (search.q ?? "")) navigate({
				to: ".",
				search: () => term ? { q: term } : {},
				replace: true
			});
		}, 350);
		return () => window.clearTimeout(t);
	}, [
		term,
		search.q,
		navigate
	]);
	const list = useServerFn(listAuditLogs);
	const { data, isLoading, isError } = useQuery({
		queryKey: [
			"admin",
			"audit",
			search.q ?? "",
			page
		],
		queryFn: () => list({ data: {
			search: search.q ?? "",
			page
		} }),
		placeholderData: keepPreviousData
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Activity log",
			description: "Who did what, and when. Exam sessions, publishing, reviews, account changes and AI use are recorded here.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				variant: "outline",
				disabled: !data?.logs.length,
				onClick: () => data && downloadText("drishti-activity-log.csv", toCsv([[
					"When",
					"Who",
					"Action",
					"Area",
					"Details"
				], ...data.logs.map((l) => [
					formatDate(l.createdAt, true),
					l.actor,
					l.action,
					l.entityType,
					l.details
				])]), "text/csv;charset=utf-8"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { "aria-hidden": "true" }), " Download this page"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 max-w-md",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: "audit-search",
				className: "mb-1.5 block font-semibold",
				children: "Search by person or action"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
					"aria-hidden": "true",
					className: "absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					id: "audit-search",
					className: "pl-10",
					value: term,
					onChange: (e) => setTerm(e.target.value),
					placeholder: "For example: attempt.submitted"
				})]
			})]
		}),
		isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingBlock, { label: "Loading activity" }) : isError || !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "rounded-xl border-2 border-destructive p-4 font-semibold text-destructive",
			children: "The activity log could not be loaded. Please reload the page."
		}) : !data.logs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: ScrollText,
			title: "No activity found",
			description: "Try a different search."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "status",
				className: "mb-2 text-muted-foreground",
				children: [
					data.total,
					" entries · page ",
					page,
					" of ",
					data.pages
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-2xl border border-border bg-card shadow-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCaption, {
						className: "sr-only",
						children: "Activity log"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "When"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Who"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Action"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Details"
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.logs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: "text-base",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "whitespace-nowrap",
								children: formatDate(l.createdAt, true)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "font-semibold",
								children: l.actor
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "font-mono text-sm text-primary",
								children: l.action
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, {
								className: "max-w-md break-words font-mono text-sm text-muted-foreground",
								children: l.details === "{}" ? "—" : l.details
							})
						]
					}, l.id)) })
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Pages",
				className: "mt-4 flex items-center justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: page <= 1,
					onClick: () => void navigate({
						to: ".",
						search: (prev) => ({
							...prev.q ? { q: prev.q } : {},
							...page - 1 > 1 ? { page: page - 1 } : {}
						})
					}),
					children: "Previous page"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					disabled: page >= data.pages,
					onClick: () => void navigate({
						to: ".",
						search: (prev) => ({
							...prev,
							page: page + 1
						})
					}),
					children: "Next page"
				})]
			})
		] })
	] });
}
//#endregion
export { ActivityPage as component };
