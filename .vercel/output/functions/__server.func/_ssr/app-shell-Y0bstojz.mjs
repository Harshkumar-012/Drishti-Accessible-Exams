import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, p as useLocation, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime, d as DialogContent, f as DialogDescription, g as DialogTrigger, h as DialogTitle, l as Dialog, m as DialogPortal, p as DialogOverlay, u as DialogClose } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Lt as Accessibility, R as MessageSquareWarning, W as LogOut, X as LayoutDashboard, Y as LifeBuoy, _ as Settings, b as ScrollText, i as User, jt as AudioLines, kt as Bell, mt as ClipboardList, nt as History, ot as FilePlusCorner, r as Users, rt as GraduationCap, s as Trophy, t as X, z as Menu } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { g as cn, l as Logo, t as Button, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { i as usePrefs } from "./prefs-provider-WcR2B4zf.mjs";
import { a as PORTAL_HELP, m as useVoiceHandler, o as PORTAL_HELP_HI, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { a as listNotifications, c as setMyLanguage, o as markNotificationsRead, t as askAssistant } from "./account.functions-iDpmlszU.mjs";
import { i as useQuery, o as useQueryClient, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { i as useSavePrefs, r as useMe } from "./use-me-CGYLwQp1.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { r as VoicePanel, t as MicButton } from "./voice-panel-CHggHvg8.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as Trigger, n as Portal, r as Root2, t as Content2 } from "../_libs/radix-ui__react-popover.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/app-shell-Y0bstojz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Popover = Root2;
var PopoverTrigger = Trigger;
var PopoverContent = import_react.forwardRef(({ className, align = "center", sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Portal, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Content2, {
	ref,
	align,
	sideOffset,
	className: cn("z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 origin-(--radix-popover-content-transform-origin)", className),
	...props
}) }));
PopoverContent.displayName = Content2.displayName;
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetPortal = DialogPortal;
var SheetOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var sheetVariants = cva("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out", {
	variants: { side: {
		top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
		bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
		left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
		right: "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm"
	} },
	defaultVariants: { side: "right" }
});
var SheetContent = import_react.forwardRef(({ side = "right", className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
	ref,
	className: cn(sheetVariants({ side }), className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	}), children]
})] }));
SheetContent.displayName = DialogContent.displayName;
var SheetHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
SheetHeader.displayName = "SheetHeader";
var SheetFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
SheetFooter.displayName = "SheetFooter";
var SheetTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
	ref,
	className: cn("text-lg font-semibold text-foreground", className),
	...props
}));
SheetTitle.displayName = DialogTitle.displayName;
var SheetDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
SheetDescription.displayName = DialogDescription.displayName;
var COMMON = [
	{
		to: "/profile",
		label: "Profile",
		icon: User
	},
	{
		to: "/settings/accessibility",
		label: "Accessibility",
		icon: Accessibility
	},
	{
		to: "/settings/voice",
		label: "Voice assistant",
		icon: AudioLines
	},
	{
		to: "/support",
		label: "Feedback and support",
		icon: LifeBuoy
	}
];
var NAV = {
	student: [
		{
			to: "/dashboard",
			label: "Dashboard",
			icon: LayoutDashboard
		},
		{
			to: "/exams",
			label: "Exams",
			icon: ClipboardList
		},
		{
			to: "/results",
			label: "Results",
			icon: Trophy
		},
		{
			to: "/history",
			label: "Exam history",
			icon: History
		},
		...COMMON
	],
	teacher: [
		{
			to: "/dashboard",
			label: "Dashboard",
			icon: LayoutDashboard
		},
		{
			to: "/teacher/exams",
			label: "My exams",
			icon: ClipboardList
		},
		{
			to: "/teacher/exams/new",
			label: "Create exam",
			icon: FilePlusCorner
		},
		{
			to: "/teacher/students",
			label: "Student performance",
			icon: GraduationCap
		},
		...COMMON
	],
	admin: [
		{
			to: "/dashboard",
			label: "Dashboard",
			icon: LayoutDashboard
		},
		{
			to: "/admin/users",
			label: "Users",
			icon: Users
		},
		{
			to: "/admin/exams",
			label: "Examinations",
			icon: ClipboardList
		},
		{
			to: "/admin/activity",
			label: "Activity log",
			icon: ScrollText
		},
		{
			to: "/admin/feedback",
			label: "Complaints and feedback",
			icon: MessageSquareWarning
		},
		{
			to: "/admin/settings",
			label: "Platform settings",
			icon: Settings
		},
		...COMMON.slice(0, 3)
	]
};
var VOICE_TARGETS = {
	student: {
		dashboard: "/dashboard",
		exams: "/exams",
		results: "/results",
		history: "/history",
		profile: "/profile",
		accessibility: "/settings/accessibility",
		voice: "/settings/voice",
		support: "/support"
	},
	teacher: {
		dashboard: "/dashboard",
		exams: "/teacher/exams",
		results: "/teacher/students",
		profile: "/profile",
		accessibility: "/settings/accessibility",
		voice: "/settings/voice",
		support: "/support"
	},
	admin: {
		dashboard: "/dashboard",
		exams: "/admin/exams",
		history: "/admin/activity",
		profile: "/profile",
		accessibility: "/settings/accessibility",
		voice: "/settings/voice",
		support: "/admin/feedback"
	}
};
function NavList({ items, onNavigate }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "space-y-1",
		children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: item.to,
			...onNavigate ? { onClick: onNavigate } : {},
			activeOptions: { exact: item.to === "/teacher/exams" },
			className: "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-base font-medium text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
			activeProps: {
				className: "bg-sidebar-accent text-sidebar-accent-foreground font-bold",
				"aria-current": "page"
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, {
				"aria-hidden": "true",
				className: "size-5 shrink-0"
			}), item.label]
		}) }, item.to))
	});
}
function useSignOut() {
	const queryClient = useQueryClient();
	const navigate = useNavigate();
	const { stopListening, stopSpeaking } = useVoice();
	return (0, import_react.useCallback)(async () => {
		stopSpeaking();
		stopListening();
		await queryClient.cancelQueries();
		queryClient.clear();
		await supabase.auth.signOut();
		navigate({
			to: "/auth",
			replace: true
		});
	}, [
		queryClient,
		navigate,
		stopListening,
		stopSpeaking
	]);
}
function Notifications({ unread }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const queryClient = useQueryClient();
	const list = useServerFn(listNotifications);
	const mark = useServerFn(markNotificationsRead);
	const { data, isLoading } = useQuery({
		queryKey: ["notifications"],
		queryFn: () => list(),
		enabled: open
	});
	const markRead = useMutation({
		mutationFn: () => mark(),
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, {
		open,
		onOpenChange: (o) => {
			setOpen(o);
			if (o && unread) markRead.mutate();
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "outline",
				size: "icon",
				className: "relative",
				"aria-label": unread ? `Notifications, ${unread} unread` : "Notifications",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { "aria-hidden": "true" }), unread > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground",
					children: unread
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
			align: "end",
			className: "w-88 max-w-[calc(100vw-2rem)] p-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "border-b border-border px-4 py-3 text-base font-bold",
				children: "Notifications"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-h-96 overflow-y-auto",
				children: [
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-4 py-6 text-sm text-muted-foreground",
						children: "Loading notifications…"
					}),
					data && data.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "px-4 py-6 text-sm text-muted-foreground",
						children: "You have no notifications yet."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: data?.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "border-b border-border px-4 py-3 last:border-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: n.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: n.body
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-muted-foreground",
								children: formatDate(n.created_at, true)
							})
						]
					}, n.id)) })
				]
			})]
		})]
	});
}
function AppShell({ children }) {
	const me = useMe();
	const location = useLocation();
	const navigate = useNavigate();
	const { setPrefs, setLanguage } = usePrefs();
	const { speak, pick, setPersist } = useVoice();
	const savePrefs = useSavePrefs();
	const saveLanguage = useServerFn(setMyLanguage);
	(0, import_react.useEffect)(() => setPersist({
		prefs: savePrefs,
		language: (code) => {
			saveLanguage({ data: { language: code } }).catch(() => void 0);
		}
	}), [
		setPersist,
		savePrefs,
		saveLanguage
	]);
	const signOut = useSignOut();
	const ask = useServerFn(askAssistant);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const role = me.role === "pending" ? "student" : me.role;
	const items = me.role === "pending" || me.suspended ? [] : NAV[role];
	const focusMode = location.pathname.startsWith("/attempt/");
	const synced = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (synced.current) return;
		synced.current = true;
		if (me.prefs) setPrefs(me.prefs);
		setLanguage(me.profile.language);
	}, [
		me,
		setPrefs,
		setLanguage
	]);
	(0, import_react.useEffect)(() => {
		if (focusMode) return;
		const limit = me.settings.sessionTimeoutMinutes * 6e4;
		let last = Date.now();
		const touch = () => {
			last = Date.now();
		};
		const events = [
			"keydown",
			"pointerdown",
			"scroll"
		];
		events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
		const timer = window.setInterval(() => {
			if (Date.now() - last > limit) {
				toast.info("You were signed out because the session was idle.");
				signOut();
			}
		}, 3e4);
		return () => {
			events.forEach((e) => window.removeEventListener(e, touch));
			window.clearInterval(timer);
		};
	}, [
		focusMode,
		me.settings.sessionTimeoutMinutes,
		signOut
	]);
	useVoiceHandler((command, heard) => {
		if (focusMode) return false;
		if (command.type === "navigate") {
			const to = VOICE_TARGETS[role][command.target];
			if (!to) {
				speak("That page is not available for your account.");
				return true;
			}
			navigate({ to });
			return true;
		}
		if (command.type === "logout") {
			speak("Signing you out.");
			signOut();
			return true;
		}
		if (command.type === "help") {
			speak(pick(PORTAL_HELP, PORTAL_HELP_HI));
			return true;
		}
		if (command.type === "unknown" && /^(how|what|where|when|why|can|could|do|does|is|tell|explain)\b/i.test(heard)) {
			speak("Let me check.", { interrupt: true });
			ask({ data: { question: heard } }).then((r) => speak(r.answer)).catch(() => speak("The portal guide is not available right now. Say help to hear the commands."));
			return true;
		}
		return false;
	});
	if (focusMode) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main",
				className: "sr-only z-50 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3",
				children: "Skip to main content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-sidebar p-4 text-sidebar-foreground lg:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/dashboard",
						className: "mb-6 rounded-lg px-2 py-2",
						"aria-label": "DRISHTI dashboard",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { onDark: true })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Main",
						className: "flex-1 overflow-y-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavList, { items })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-xl border border-sidebar-border p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate font-semibold",
								children: me.profile.full_name || me.profile.email
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm capitalize text-sidebar-foreground/75",
								children: me.role === "admin" ? "Administrator" : me.role === "pending" ? "Awaiting approval" : me.role
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								onClick: () => void signOut(),
								className: "mt-3 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 font-semibold hover:bg-sidebar-accent",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
									"aria-hidden": "true",
									className: "size-5"
								}), "Sign out"]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
							open: mobileOpen,
							onOpenChange: setMobileOpen,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "icon",
									className: "lg:hidden",
									"aria-label": "Open menu",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { "aria-hidden": "true" })
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
								side: "left",
								className: "w-80 border-sidebar-border bg-sidebar p-4 text-sidebar-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, {
										className: "mb-4 text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
											asChild: true,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { onDark: true }) })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, {
											className: "text-sidebar-foreground/75",
											children: me.profile.full_name
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
										"aria-label": "Main",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavList, {
											items,
											onNavigate: () => setMobileOpen(false)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => void signOut(),
										className: "mt-4 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 font-semibold hover:bg-sidebar-accent",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {
											"aria-hidden": "true",
											className: "size-5"
										}), "Sign out"]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "lg:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicButton, { className: "hidden sm:inline-flex" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Popover, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PopoverTrigger, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										size: "icon",
										"aria-label": "Voice assistant panel",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AudioLines, { "aria-hidden": "true" })
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PopoverContent, {
									align: "end",
									className: "w-96 max-w-[calc(100vw-2rem)]",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
											className: "mb-3 text-base font-bold",
											children: "Voice assistant"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoicePanel, { compact: true }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 text-sm text-muted-foreground",
											children: "Shortcuts: Alt + V turns the microphone on or off. Escape stops speech. Say “help” to hear all commands, or ask a question such as “how do I start an exam”."
										})
									]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notifications, { unread: me.unread })
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					id: "main",
					tabIndex: -1,
					className: cn("mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8"),
					children
				})]
			})
		]
	});
}
//#endregion
export { useSignOut as n, AppShell as t };
