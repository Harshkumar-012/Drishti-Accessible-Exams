import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, R as MessageSquareWarning } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, c as LoadingBlock, m as StatusBadge, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as Label } from "./label-CAwhmD-q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { c as listFeedback, u as respondFeedback } from "./admin.functions-CCuwaSzE.mjs";
import { t as Route } from "./admin.feedback-BL3hVt8S.mjs";
import { r as TextAreaField } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.feedback-KI8UleQx.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATUSES = [
	"all",
	"open",
	"in_progress",
	"resolved"
];
function FeedbackPage() {
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const filter = STATUSES.find((s) => s === search.status) ?? "all";
	const list = useServerFn(listFeedback);
	const { data, isLoading, isError } = useQuery({
		queryKey: [
			"admin",
			"feedback",
			filter
		],
		queryFn: () => list({ data: { status: filter } })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Complaints and feedback",
			description: "Messages from students and teachers, including accommodation requests."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 w-64",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
				htmlFor: "fb-filter",
				className: "mb-1.5 block font-semibold",
				children: "Show"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
				value: filter,
				onValueChange: (v) => void navigate({
					to: ".",
					search: () => v === "all" ? {} : { status: v }
				}),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
					id: "fb-filter",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "all",
						children: "All messages"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "open",
						children: "Open"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "in_progress",
						children: "In progress"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
						value: "resolved",
						children: "Resolved"
					})
				] })]
			})]
		}),
		isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingBlock, { label: "Loading messages" }) : isError || !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "rounded-xl border-2 border-destructive p-4 font-semibold text-destructive",
			children: "Messages could not be loaded. Please reload the page."
		}) : !data.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: MessageSquareWarning,
			title: "No messages here",
			description: "Complaints, feedback and accommodation requests appear here."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-4 xl:grid-cols-2",
			children: data.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeedbackCard, { item: f }, `${f.id}-${f.status}-${f.response}`))
		})
	] });
}
function FeedbackCard({ item }) {
	const queryClient = useQueryClient();
	const respond = useServerFn(respondFeedback);
	const [response, setResponse] = (0, import_react.useState)(item.response);
	const [status, setStatus] = (0, import_react.useState)(item.status);
	const mutation = useMutation({
		mutationFn: () => respond({ data: {
			id: item.id,
			status,
			response
		} }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["admin"] });
			toast.success("Reply saved. The sender was notified.");
		},
		onError: (e) => toast.error(errorMessage(e, "The reply could not be saved."))
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: item.status }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-muted px-3 py-1 text-sm font-semibold capitalize",
						children: item.category
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "ml-auto text-sm text-muted-foreground",
						children: formatDate(item.createdAt, true)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-3 text-xl font-bold",
				children: item.subject
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"From ",
					item.from,
					" · ",
					item.email
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 whitespace-pre-line text-lg",
				children: item.message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 space-y-3 border-t border-border pt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
					label: `Reply to ${item.from}`,
					rows: 3,
					maxLength: 2e3,
					value: response,
					onChange: (e) => setResponse(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "w-48",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: `status-${item.id}`,
							className: "mb-1.5 block font-semibold",
							children: "Status"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: status,
							onValueChange: setStatus,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: `status-${item.id}`,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "open",
									children: "Open"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "in_progress",
									children: "In progress"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "resolved",
									children: "Resolved"
								})
							] })]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						disabled: mutation.isPending,
						onClick: () => mutation.mutate(),
						children: [mutation.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							"aria-hidden": "true",
							className: "animate-spin"
						}), "Save reply"]
					})]
				})]
			})
		]
	});
}
//#endregion
export { FeedbackPage as component };
