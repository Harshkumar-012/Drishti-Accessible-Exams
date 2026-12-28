import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, St as ChevronRight, Tt as Check, a as UserPlus, gt as Circle, r as Users, y as Search } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, c as LoadingBlock, g as cn, m as StatusBadge, o as EmptyState, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { a as object, o as string, t as _enum } from "../_libs/zod.mjs";
import { o as keepPreviousData } from "../_libs/tanstack__query-core.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { r as useMe } from "./use-me-CGYLwQp1.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as Label, t as Input } from "./label-CAwhmD-q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as Label2, c as Root2, d as SubTrigger2, f as Trigger, i as ItemIndicator2, l as Separator2, n as Content2, o as Portal2, r as Item2, s as RadioItem2, t as CheckboxItem2, u as SubContent2 } from "../_libs/@radix-ui/react-dropdown-menu+[...].mjs";
import { f as setAccommodation, l as listUsers, n as createUser, p as setUserStatus, r as deleteUser, t as approveTeacher } from "./admin.functions-CCuwaSzE.mjs";
import { a as TableHead, i as TableCell, n as TableBody, o as TableHeader, r as TableCaption, s as TableRow, t as Table } from "./table-CCBfDbqs.mjs";
import { i as TextField, o as fieldErrors, r as TextAreaField, t as Field } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
import { t as Route } from "./admin.users-BhXH_6Zd.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-CAg8VM1Z.mjs";
import { a as DialogHeader, i as DialogFooter, n as DialogContent, o as DialogTitle, r as DialogDescription, t as Dialog } from "./dialog-CgrSa5uA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.users-BajotzEU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DropdownMenu = Root2;
var DropdownMenuTrigger = Trigger;
var DropdownMenuSubTrigger = import_react.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SubTrigger2, {
	ref,
	className: cn("flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm focus:outline-hidden focus:bg-accent data-[state=open]:bg-accent [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", inset && "pl-8", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "ml-auto" })]
}));
DropdownMenuSubTrigger.displayName = SubTrigger2.displayName;
var DropdownMenuSubContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SubContent2, {
	ref,
	className: cn("z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}));
DropdownMenuSubContent.displayName = SubContent2.displayName;
var DropdownMenuContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	sideOffset,
	className: cn("z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[8rem] overflow-y-auto overflow-x-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md", "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-dropdown-menu-content-transform-origin)", className),
	...props
}) }));
DropdownMenuContent.displayName = Content2.displayName;
var DropdownMenuItem = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm focus:outline-hidden transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&>svg]:size-4 [&>svg]:shrink-0", inset && "pl-8", className),
	...props
}));
DropdownMenuItem.displayName = Item2.displayName;
var DropdownMenuCheckboxItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CheckboxItem2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm focus:outline-hidden transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIndicator2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }) })
	}), children]
}));
DropdownMenuCheckboxItem.displayName = CheckboxItem2.displayName;
var DropdownMenuRadioItem = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(RadioItem2, {
	ref,
	className: cn("relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm focus:outline-hidden transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50", className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemIndicator2, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Circle, { className: "h-2 w-2 fill-current" }) })
	}), children]
}));
DropdownMenuRadioItem.displayName = RadioItem2.displayName;
var DropdownMenuLabel = import_react.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label2, {
	ref,
	className: cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className),
	...props
}));
DropdownMenuLabel.displayName = Label2.displayName;
var DropdownMenuSeparator = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Separator2, {
	ref,
	className: cn("-mx-1 my-1 h-px bg-muted", className),
	...props
}));
DropdownMenuSeparator.displayName = Separator2.displayName;
var DropdownMenuShortcut = ({ className, ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("ml-auto text-xs tracking-widest opacity-60", className),
		...props
	});
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";
var ROLES = [
	"all",
	"student",
	"teacher",
	"admin",
	"pending"
];
var createSchema = object({
	fullName: string().trim().min(2, "Enter the person's name").max(100),
	email: string().trim().email("Enter a valid email address"),
	password: string().min(8, "The password needs at least 8 characters").max(72),
	institution: string().trim().max(150),
	role: _enum([
		"student",
		"teacher",
		"admin"
	])
});
function UsersPage() {
	const me = useMe();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();
	const queryClient = useQueryClient();
	const role = ROLES.find((r) => r === search.role) ?? "all";
	const page = search.page ?? 1;
	const [term, setTerm] = (0, import_react.useState)(search.q ?? "");
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => {
			if (term !== (search.q ?? "")) navigate({
				to: ".",
				search: (prev) => ({
					...prev.role ? { role: prev.role } : {},
					...term ? { q: term } : {}
				}),
				replace: true
			});
		}, 350);
		return () => window.clearTimeout(t);
	}, [
		term,
		search.q,
		navigate
	]);
	const list = useServerFn(listUsers);
	const { data, isLoading, isError } = useQuery({
		queryKey: [
			"admin",
			"users",
			role,
			search.q ?? "",
			page
		],
		queryFn: () => list({ data: {
			role,
			search: search.q ?? "",
			page
		} }),
		placeholderData: keepPreviousData
	});
	const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin"] });
	const onError = (fallback) => (e) => {
		toast.error(errorMessage(e, fallback));
	};
	const approveFn = useServerFn(approveTeacher);
	const statusFn = useServerFn(setUserStatus);
	const accFn = useServerFn(setAccommodation);
	const createFn = useServerFn(createUser);
	const deleteFn = useServerFn(deleteUser);
	const approve = useMutation({
		mutationFn: (v) => approveFn({ data: v }),
		onSuccess: async (_, v) => {
			await refresh();
			toast.success(v.approve ? "Teacher approved" : "Teacher approval withdrawn");
		},
		onError: onError("The approval could not be changed.")
	});
	const status = useMutation({
		mutationFn: (v) => statusFn({ data: v }),
		onSuccess: async (_, v) => {
			await refresh();
			toast.success(v.status === "suspended" ? "Account suspended" : "Account reactivated");
		},
		onError: onError("The account status could not be changed.")
	});
	const [acc, setAcc] = (0, import_react.useState)(null);
	const [accPct, setAccPct] = (0, import_react.useState)("0");
	const [accNotes, setAccNotes] = (0, import_react.useState)("");
	const saveAcc = useMutation({
		mutationFn: () => accFn({ data: {
			id: acc?.id ?? "",
			extraTimePercent: Math.round(Number(accPct)),
			notes: accNotes
		} }),
		onSuccess: async () => {
			setAcc(null);
			await refresh();
			toast.success("Accommodation saved. It applies to exams started from now on.");
		},
		onError: onError("The accommodation could not be saved.")
	});
	const [createOpen, setCreateOpen] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		fullName: "",
		email: "",
		password: "",
		institution: "",
		role: "student"
	});
	const [errors, setErrors] = (0, import_react.useState)({});
	const create = useMutation({
		mutationFn: (v) => createFn({ data: v }),
		onSuccess: async () => {
			setCreateOpen(false);
			setForm({
				fullName: "",
				email: "",
				password: "",
				institution: "",
				role: "student"
			});
			await refresh();
			toast.success("Account created. The person can sign in straight away.");
		},
		onError: onError("The account could not be created.")
	});
	const submitCreate = (e) => {
		e.preventDefault();
		const parsed = createSchema.safeParse(form);
		if (!parsed.success) return setErrors(fieldErrors(parsed.error.issues));
		setErrors({});
		create.mutate(parsed.data);
	};
	const [toDelete, setToDelete] = (0, import_react.useState)(null);
	const remove = useMutation({
		mutationFn: () => deleteFn({ data: { id: toDelete?.id ?? "" } }),
		onSuccess: async () => {
			setToDelete(null);
			await refresh();
			toast.success("Account deleted");
		},
		onError: onError("The account could not be deleted.")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "User management",
			description: "Approve teachers, set exam accommodations, and suspend or remove accounts.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				onClick: () => setCreateOpen(true),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { "aria-hidden": "true" }), " Add user"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex flex-wrap items-end gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-60 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "user-search",
					className: "mb-1.5 block font-semibold",
					children: "Search by name or email"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						"aria-hidden": "true",
						className: "absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "user-search",
						className: "pl-10",
						value: term,
						onChange: (e) => setTerm(e.target.value)
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-56",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "role-filter",
					className: "mb-1.5 block font-semibold",
					children: "Show"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
					value: role,
					onValueChange: (v) => void navigate({
						to: ".",
						search: (prev) => ({
							...prev.q ? { q: prev.q } : {},
							...v === "all" ? {} : { role: v }
						})
					}),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
						id: "role-filter",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "all",
							children: "Everyone"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "student",
							children: "Students"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "teacher",
							children: "Teachers"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "admin",
							children: "Administrators"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
							value: "pending",
							children: "Teachers awaiting approval"
						})
					] })]
				})]
			})]
		}),
		isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingBlock, { label: "Loading users" }) : isError || !data ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "rounded-xl border-2 border-destructive p-4 font-semibold text-destructive",
			children: "Users could not be loaded. Please reload the page."
		}) : !data.users.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			icon: Users,
			title: "No users match",
			description: "Try a different search or filter."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "status",
				className: "mb-2 text-muted-foreground",
				children: [
					data.total,
					" ",
					data.total === 1 ? "user" : "users",
					" · page ",
					data.page,
					" of ",
					data.pages
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-2xl border border-border bg-card shadow-soft",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Table, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCaption, {
						className: "sr-only",
						children: "Users"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHeader, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Name"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Role"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Status"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Extra time"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: "Joined"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableHead, {
							scope: "col",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "Actions"
							})
						})
					] }) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableBody, { children: data.users.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableRow, {
						className: "text-base",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TableHead, {
								scope: "row",
								className: "text-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-semibold",
									children: u.name || "No name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-sm font-normal text-muted-foreground",
									children: [u.email, u.institution ? ` · ${u.institution}` : ""]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: u.role === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, {
								status: "pending",
								label: "Teacher, awaiting approval"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "capitalize",
								children: u.role === "admin" ? "Administrator" : u.role
							}) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: u.status }) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: u.role === "student" ? u.extraTimePercent ? `${u.extraTimePercent}%` : "None" : "—" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: formatDate(u.createdAt) }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableCell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap justify-end gap-2",
								children: [u.role === "pending" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									size: "sm",
									disabled: approve.isPending,
									onClick: () => approve.mutate({
										id: u.id,
										approve: true
									}),
									"aria-label": `Approve ${u.name || u.email}`,
									children: "Approve"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenu, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuTrigger, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										size: "sm",
										"aria-label": `Actions for ${u.name || u.email}`,
										children: "Actions"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DropdownMenuContent, {
									align: "end",
									className: "min-w-56",
									children: [
										u.role === "student" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
											className: "min-h-10 text-base",
											onSelect: () => {
												setAcc(u);
												setAccPct(String(u.extraTimePercent));
												setAccNotes(u.accommodationNotes);
											},
											children: "Set extra time"
										}),
										u.role === "teacher" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
											className: "min-h-10 text-base",
											onSelect: () => approve.mutate({
												id: u.id,
												approve: false
											}),
											children: "Withdraw teacher approval"
										}),
										u.id !== me.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
												className: "min-h-10 text-base",
												onSelect: () => status.mutate({
													id: u.id,
													status: u.status === "active" ? "suspended" : "active"
												}),
												children: u.status === "active" ? "Suspend account" : "Reactivate account"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuSeparator, {}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
												className: "min-h-10 text-base text-destructive",
												onSelect: () => setToDelete(u),
												children: "Delete account"
											})
										] }),
										u.id === me.id && u.role !== "student" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DropdownMenuItem, {
											disabled: true,
											className: "min-h-10 text-base",
											children: "This is your account"
										})
									]
								})] })]
							}) })
						]
					}, u.id)) })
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
							...prev.role ? { role: prev.role } : {},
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
		] }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: !!acc,
			onOpenChange: (o) => !o && setAcc(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, {
					className: "text-2xl",
					children: ["Extra time for ", acc?.name]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Added automatically to every exam this student starts. The server enforces it." })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Extra time, in percent",
						type: "number",
						inputMode: "numeric",
						min: 0,
						max: 200,
						step: 5,
						value: accPct,
						onChange: (e) => setAccPct(e.target.value),
						hint: "For example 25 gives 37 and a half minutes for a 30 minute exam. Use 0 for none."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
						label: "Notes",
						rows: 2,
						value: accNotes,
						onChange: (e) => setAccNotes(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => setAcc(null),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						disabled: saveAcc.isPending || accPct === "" || Number(accPct) < 0 || Number(accPct) > 200,
						onClick: () => saveAcc.mutate(),
						children: [saveAcc.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							"aria-hidden": "true",
							className: "animate-spin"
						}), "Save"]
					})]
				})
			] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
			open: createOpen,
			onOpenChange: setCreateOpen,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
				className: "text-2xl",
				children: "Add user"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "The account is ready to use at once. Share the password with the person privately." })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submitCreate,
				noValidate: true,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Role",
						htmlFor: "new-role",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: form.role,
							onValueChange: (v) => setForm({
								...form,
								role: v
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "new-role",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "student",
									children: "Student"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "teacher",
									children: "Teacher (approved)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: "admin",
									children: "Administrator"
								})
							] })]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Full name",
						required: true,
						value: form.fullName,
						onChange: (e) => setForm({
							...form,
							fullName: e.target.value
						}),
						error: errors["fullName"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Email address",
						type: "email",
						required: true,
						value: form.email,
						onChange: (e) => setForm({
							...form,
							email: e.target.value
						}),
						error: errors["email"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "Temporary password",
						type: "text",
						required: true,
						autoComplete: "off",
						value: form.password,
						onChange: (e) => setForm({
							...form,
							password: e.target.value
						}),
						error: errors["password"],
						hint: "At least 8 characters."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
						label: "School or institution",
						value: form.institution,
						onChange: (e) => setForm({
							...form,
							institution: e.target.value
						}),
						error: errors["institution"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => setCreateOpen(false),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							disabled: create.isPending,
							children: [create.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								"aria-hidden": "true",
								className: "animate-spin"
							}), create.isPending ? "Creating…" : "Create account"]
						})]
					})
				]
			})] })
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
			open: !!toDelete,
			onOpenChange: (o) => !o && setToDelete(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
				"Delete ",
				toDelete?.name || toDelete?.email,
				"?"
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogDescription, {
				className: "text-base",
				children: "This removes the account with its exams, attempts and results. It cannot be undone. To block sign-in without losing data, suspend the account instead."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Keep account" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
				onClick: (e) => {
					e.preventDefault();
					remove.mutate();
				},
				children: remove.isPending ? "Deleting…" : "Delete account"
			})] })] })
		})
	] });
}
//#endregion
export { UsersPage as component };
