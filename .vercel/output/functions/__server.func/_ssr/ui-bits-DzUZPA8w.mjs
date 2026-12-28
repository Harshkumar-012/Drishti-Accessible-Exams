import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useRouter, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime, j as Slot } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, c as TriangleAlert, st as Eye } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ui-bits-DzUZPA8w.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold cursor-pointer transition-colors  disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0", {
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
			destructive: "bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90",
			outline: "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
			secondary: "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
			ghost: "hover:bg-accent hover:text-accent-foreground",
			link: "text-primary underline underline-offset-4 hover:no-underline",
			hero: "bg-brand text-primary-foreground shadow-elegant hover:opacity-90",
			onNavy: "bg-navy-foreground text-navy hover:bg-navy-foreground/90",
			outlineNavy: "border-2 border-navy-foreground/70 text-navy-foreground hover:bg-navy-foreground/10"
		},
		size: {
			default: "h-11 px-5 py-2",
			xs: "h-6 gap-1 rounded-md px-2 text-xs [&_svg]:size-3",
			sm: "h-9 rounded-md px-3 text-sm",
			lg: "h-13 rounded-xl px-7 text-base",
			icon: "h-11 w-11",
			"icon-xs": "h-6 w-6 [&_svg]:size-3",
			"icon-sm": "h-8 w-8",
			"icon-lg": "h-10 w-10"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
var Button = import_react.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size,
			className
		})),
		ref,
		...props
	});
});
Button.displayName = "Button";
var badgeVariants = cva("inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2", {
	variants: { variant: {
		default: "border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80",
		secondary: "border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80",
		destructive: "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
		outline: "text-foreground"
	} },
	defaultVariants: { variant: "default" }
});
function Badge({ className, variant, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn(badgeVariants({ variant }), className),
		...props
	});
}
var Card = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	className: cn("rounded-xl border bg-card text-card-foreground shadow", className),
	...props
}));
Card.displayName = "Card";
var CardHeader = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	className: cn("flex flex-col space-y-1.5 p-6", className),
	...props
}));
CardHeader.displayName = "CardHeader";
var CardTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	className: cn("font-semibold leading-none tracking-tight", className),
	...props
}));
CardTitle.displayName = "CardTitle";
var CardDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
CardDescription.displayName = "CardDescription";
var CardContent = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	className: cn("p-6 pt-0", className),
	...props
}));
CardContent.displayName = "CardContent";
var CardFooter = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	ref,
	className: cn("flex items-center p-6 pt-0", className),
	...props
}));
CardFooter.displayName = "CardFooter";
function Logo({ className, onDark = false }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: cn("inline-flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight", onDark ? "text-navy-foreground" : "text-foreground", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": "true",
			className: "grid size-9 place-items-center rounded-xl bg-brand text-primary-foreground shadow-elegant",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {
				className: "size-5",
				strokeWidth: 2.5
			})
		}), "DRISHTI"]
	});
}
/** Page title. It takes focus when the page opens so screen readers announce where the person is. */
function PageHeader({ title, description, actions, eyebrow }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const active = document.activeElement;
		if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) return;
		ref.current?.focus({ preventScroll: true });
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [
				eyebrow && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-1 text-sm font-bold uppercase tracking-widest text-primary",
					children: eyebrow
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					ref,
					tabIndex: -1,
					className: "text-3xl font-extrabold text-foreground sm:text-4xl",
					children: title
				}),
				description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-2xl text-base text-muted-foreground",
					children: description
				})
			]
		}), actions && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex shrink-0 flex-wrap gap-2",
			children: actions
		})]
	});
}
function StatCard({ label, value, hint, icon: Icon, tone = "primary" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
		className: "shadow-soft",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(CardContent, {
			className: "flex items-center gap-4 p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: cn("grid size-12 shrink-0 place-items-center rounded-xl", {
					primary: "bg-accent text-accent-foreground",
					navy: "bg-navy text-navy-foreground",
					success: "bg-success text-success-foreground",
					warning: "bg-warning text-warning-foreground"
				}[tone]),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-6" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-medium text-muted-foreground",
						children: label
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl font-extrabold text-foreground",
						children: value
					}),
					hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: hint
					})
				]
			})]
		})
	});
}
function EmptyState({ icon: Icon, title, description, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col items-center rounded-2xl border-2 border-dashed border-border bg-card px-6 py-12 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "mb-4 grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-7" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl font-bold",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-md text-muted-foreground",
				children: description
			}),
			action && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5",
				children: action
			})
		]
	});
}
function LoadingBlock({ label = "Loading" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "status",
		"aria-live": "polite",
		className: "flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
			"aria-hidden": "true",
			className: "size-8 animate-spin text-primary"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-base font-medium",
			children: [label, "…"]
		})]
	});
}
function RouteError({ error, reset }) {
	const router = useRouter();
	const message = error instanceof Error && error.message && error.message.length < 200 ? error.message : "Something went wrong while loading this page.";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "alert",
		className: "mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "mb-4 grid size-14 place-items-center rounded-2xl bg-destructive text-destructive-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "size-7" })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "This page could not be loaded"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-muted-foreground",
				children: message
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap justify-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					onClick: () => {
						router.invalidate();
						reset();
					},
					children: "Try again"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "outline",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						children: "Go to the home page"
					})
				})]
			})
		]
	});
}
function RouteNotFound() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Page not found"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-muted-foreground",
				children: "The page you asked for does not exist or was removed."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					children: "Go to the home page"
				})
			})
		]
	});
}
var STATUS_STYLE = {
	published: "bg-success text-success-foreground",
	available: "bg-success text-success-foreground",
	graded: "bg-success text-success-foreground",
	resolved: "bg-success text-success-foreground",
	active: "bg-success text-success-foreground",
	draft: "bg-muted text-foreground border border-border",
	closed: "bg-navy text-navy-foreground",
	completed: "bg-navy text-navy-foreground",
	in_progress: "bg-warning text-warning-foreground",
	submitted: "bg-warning text-warning-foreground",
	upcoming: "bg-accent text-accent-foreground",
	open: "bg-warning text-warning-foreground",
	pending: "bg-warning text-warning-foreground",
	suspended: "bg-destructive text-destructive-foreground",
	practice: "bg-accent text-accent-foreground",
	exam: "bg-secondary text-secondary-foreground"
};
var STATUS_LABEL = {
	in_progress: "In progress",
	submitted: "Awaiting review",
	graded: "Marked",
	pending: "Awaiting approval"
};
function StatusBadge({ status, label }) {
	const text = label ?? STATUS_LABEL[status] ?? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
		className: cn("border-transparent px-2.5 py-1 text-sm font-semibold shadow-none hover:bg-none", STATUS_STYLE[status] ?? "bg-muted text-foreground"),
		children: text
	});
}
function FieldError({ id, message }) {
	if (!message) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		id,
		role: "alert",
		className: "mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-destructive",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
			"aria-hidden": "true",
			className: "size-4 shrink-0"
		}), message]
	});
}
function formatDate(value, withTime = false) {
	if (!value) return "—";
	return new Date(value).toLocaleDateString("en-IN", {
		day: "numeric",
		month: "short",
		year: "numeric",
		...withTime ? {
			hour: "2-digit",
			minute: "2-digit"
		} : {}
	});
}
function errorMessage(err, fallback = "Something went wrong. Please try again.") {
	if (err instanceof Error && err.message) {
		try {
			const parsed = JSON.parse(err.message);
			if (Array.isArray(parsed)) {
				const first = parsed[0];
				if (first && typeof first === "object" && "message" in first && typeof first.message === "string") return first.message;
			}
		} catch {}
		if (err.message.length < 300 && !err.message.startsWith("Unauthorized")) return err.message;
	}
	return fallback;
}
//#endregion
export { errorMessage as _, CardTitle as a, LoadingBlock as c, RouteError as d, RouteNotFound as f, cn as g, buttonVariants as h, CardHeader as i, Logo as l, StatusBadge as m, Card as n, EmptyState as o, StatCard as p, CardContent as r, FieldError as s, Button as t, PageHeader as u, formatDate as v };
