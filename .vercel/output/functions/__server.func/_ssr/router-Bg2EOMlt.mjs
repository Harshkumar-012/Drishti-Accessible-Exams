import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { S as useRouter, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, p as useLocation, q as redirect, v as createFileRoute, x as useNavigate, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { c as LoadingBlock, d as RouteError, f as RouteNotFound } from "./ui-bits-DzUZPA8w.mjs";
import { n as PrefsProvider } from "./prefs-provider-WcR2B4zf.mjs";
import { m as useVoiceHandler, p as useVoice, s as VoiceProvider } from "./voice-provider-JiRZD6_l.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { a as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { n as meQuery, t as guard } from "./use-me-CGYLwQp1.mjs";
import { t as MicButton } from "./voice-panel-CHggHvg8.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { t as Route$21 } from "./admin.activity-CnOUHw1q.mjs";
import { c as studentsQuery, l as teacherDashboardQuery, n as adminExamsQuery, s as settingsQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { t as Route$22 } from "./admin.feedback-BL3hVt8S.mjs";
import { t as Route$23 } from "./admin.users-BhXH_6Zd.mjs";
import { a as historyQuery, u as studentHomeQuery } from "./queries-C338C8g7.mjs";
import { t as Route$24 } from "./attempt._attemptId-B-UZi72i.mjs";
import { t as Route$25 } from "./exams._examId-CaL0XOYR.mjs";
import { t as Route$26 } from "./results._attemptId-B83XDkk9.mjs";
import { t as infoQuery } from "./routes-CiFLGyQb.mjs";
import { t as myFeedbackQuery } from "./support-DlOklNrR.mjs";
import { t as Route$27 } from "./submitted._attemptId-BgWMA14T.mjs";
import { t as Route$28 } from "./teacher.review._attemptId-B21LLqDm.mjs";
import { t as Route$29 } from "./teacher.exams._examId.index-CKLrdXId.mjs";
import { t as Route$30 } from "./teacher.exams._examId.live-CfNryd91.mjs";
import { t as Route$31 } from "./teacher.exams._examId.results-kymTTBWc.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-Bg2EOMlt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-BdJq-9nX.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
var PUBLIC_PATHS = [
	"/",
	"/auth",
	"/register",
	"/forgot-password",
	"/reset-password"
];
/** Voice commands that work before sign-in, and the microphone button on the home page. */
function GlobalVoiceCommands() {
	const navigate = useNavigate();
	const pathname = useLocation({ select: (l) => l.pathname });
	const { speak, pick, setKeepListening } = useVoice();
	const isPublic = PUBLIC_PATHS.includes(pathname);
	(0, import_react.useEffect)(() => {
		if (!isPublic) return;
		setKeepListening(true);
		return () => setKeepListening(false);
	}, [isPublic, setKeepListening]);
	useVoiceHandler((command) => {
		if (!isPublic) {
			if (command.type === "open_login" || command.type === "login" || command.type === "enter_email" || command.type === "enter_password") {
				speak(pick("You are already signed in.", "आप पहले से साइन इन हैं।"));
				return true;
			}
			return false;
		}
		if (pathname === "/auth") return false;
		if (command.type === "open_login" || command.type === "login" || command.type === "start" || command.type === "enter_email" || command.type === "enter_password") {
			speak(pick("Opening the sign in page.", "साइन इन पेज खुल रहा है।"));
			navigate({ to: "/auth" });
			return true;
		}
		if (command.type === "help") {
			speak(pick("You are not signed in yet. Say open login to go to the sign in page. After signing in, say start exam. You can also say speak faster, speak slower, or switch to Hindi.", "आपने अभी साइन इन नहीं किया है। साइन इन पेज पर जाने के लिए लॉगिन खोलें बोलें। साइन इन के बाद परीक्षा शुरू करें बोलें। आप तेज़ बोलें, धीरे बोलें, या अंग्रेज़ी में बोलें भी कह सकते हैं।"));
			return true;
		}
		return false;
	});
	if (pathname !== "/") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed bottom-4 right-4 z-40",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicButton, {
			size: "lg",
			className: "bg-background shadow-elegant data-[state=on]:bg-primary"
		})
	});
}
var Toaster$1 = ({ ...props }) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$20 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "DRISHTI – AI Accessible Exam Portal" },
			{
				name: "description",
				content: "An online exam portal blind and visually impaired students can use independently, by voice, keyboard or screen reader."
			},
			{
				name: "author",
				content: "DRISHTI"
			},
			{
				property: "og:title",
				content: "DRISHTI – AI Accessible Exam Portal"
			},
			{
				property: "og:description",
				content: "An online exam portal blind and visually impaired students can use independently, by voice, keyboard or screen reader."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.svg",
				type: "image/svg+xml"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$20.useRouteContext();
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		const { data } = supabase.auth.onAuthStateChange((event) => {
			if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
			router.invalidate();
			if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
		});
		return () => data.subscription.unsubscribe();
	}, [router, queryClient]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrefsProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(VoiceProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GlobalVoiceCommands, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {
				position: "top-center",
				closeButton: true
			})
		] }) })
	});
}
var $$splitComponentImporter$19 = () => import("./routes-C0NHh-Ud.mjs");
var Route$19 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "DRISHTI – AI Accessible Exam Portal for Blind and Visually Impaired Students" },
		{
			name: "description",
			content: "Every student deserves an equal opportunity. DRISHTI lets blind and visually impaired students take online exams independently with voice commands, text-to-speech and full keyboard access."
		},
		{
			property: "og:title",
			content: "DRISHTI – AI Accessible Exam Portal"
		},
		{
			property: "og:description",
			content: "Take online exams independently with voice commands, text-to-speech, dictated answers and full screen-reader support."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	loader: ({ context }) => context.queryClient.ensureQueryData(infoQuery),
	component: lazyRouteComponent($$splitComponentImporter$19, "component")
});
var $$splitComponentImporter$18 = () => import("./route-C8zShJIR.mjs");
var $$splitErrorComponentImporter = () => import("./route-DOrSygv7.mjs");
var Route$18 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data } = await supabase.auth.getUser();
		if (!data.user) throw redirect({ to: "/auth" });
	},
	loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
	pendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingBlock, { label: "Opening DRISHTI" }),
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter$18, "component")
});
var $$splitComponentImporter$17 = () => import("./auth-BFewMRoI.mjs");
var Route$17 = createFileRoute("/auth")({
	head: () => ({ meta: [
		{ title: "Sign in – DRISHTI" },
		{
			name: "description",
			content: "Sign in to DRISHTI, the accessible exam portal, with spoken guidance for every step."
		},
		{
			property: "og:title",
			content: "Sign in – DRISHTI"
		},
		{
			property: "og:description",
			content: "Sign in to DRISHTI, the accessible exam portal, with spoken guidance for every step."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$17, "component")
});
var $$splitComponentImporter$16 = () => import("./forgot-password-B9mSkmC_.mjs");
var Route$16 = createFileRoute("/forgot-password")({
	head: () => ({ meta: [
		{ title: "Reset your password – DRISHTI" },
		{
			name: "description",
			content: "Request a password reset link for your DRISHTI account."
		},
		{
			property: "og:title",
			content: "Reset your password – DRISHTI"
		},
		{
			property: "og:description",
			content: "Request a password reset link for your DRISHTI account."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$16, "component")
});
var $$splitComponentImporter$15 = () => import("./register-CDCV5H_3.mjs");
var Route$15 = createFileRoute("/register")({
	head: () => ({ meta: [
		{ title: "Create an account – DRISHTI" },
		{
			name: "description",
			content: "Register as a student or teacher on DRISHTI, the accessible exam portal."
		},
		{
			property: "og:title",
			content: "Create an account – DRISHTI"
		},
		{
			property: "og:description",
			content: "Register as a student or teacher on DRISHTI, the accessible exam portal."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$15, "component")
});
var $$splitComponentImporter$14 = () => import("./reset-password-C36dbHiS.mjs");
var Route$14 = createFileRoute("/reset-password")({
	head: () => ({ meta: [
		{ title: "Choose a new password – DRISHTI" },
		{
			name: "description",
			content: "Set a new password for your DRISHTI account."
		},
		{
			name: "robots",
			content: "noindex"
		},
		{
			property: "og:title",
			content: "Choose a new password – DRISHTI"
		},
		{
			property: "og:description",
			content: "Set a new password for your DRISHTI account."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$14, "component")
});
var $$splitComponentImporter$13 = () => import("./account-status-CvFMMD_2.mjs");
var Route$13 = createFileRoute("/_authenticated/account-status")({
	head: () => ({ meta: [{ title: "Account status – DRISHTI" }, {
		name: "description",
		content: "The status of your DRISHTI account."
	}] }),
	beforeLoad: async ({ context }) => {
		const me = await context.queryClient.fetchQuery(meQuery);
		if (!me.suspended && me.role !== "pending") throw redirect({ to: "/dashboard" });
	},
	component: lazyRouteComponent($$splitComponentImporter$13, "component")
});
var $$splitComponentImporter$12 = () => import("./dashboard-DXsGZd1-.mjs");
var Route$12 = createFileRoute("/_authenticated/dashboard")({
	head: () => ({ meta: [{ title: "Dashboard – DRISHTI" }, {
		name: "description",
		content: "Your DRISHTI dashboard."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient),
	component: lazyRouteComponent($$splitComponentImporter$12, "component")
});
var $$splitComponentImporter$11 = () => import("./history-0l7fhWC-.mjs");
var Route$11 = createFileRoute("/_authenticated/history")({
	head: () => ({ meta: [{ title: "Exam history – DRISHTI" }, {
		name: "description",
		content: "Every exam and practice set you have submitted."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
	loader: ({ context }) => context.queryClient.ensureQueryData(historyQuery),
	component: lazyRouteComponent($$splitComponentImporter$11, "component")
});
var $$splitComponentImporter$10 = () => import("./profile-Ca1E4x3d.mjs");
var Route$10 = createFileRoute("/_authenticated/profile")({
	head: () => ({ meta: [{ title: "Profile – DRISHTI" }, {
		name: "description",
		content: "Your profile, language and password."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./support-DSfKeJzI.mjs");
var Route$9 = createFileRoute("/_authenticated/support")({
	head: () => ({ meta: [{ title: "Feedback and support – DRISHTI" }, {
		name: "description",
		content: "Send feedback, report a problem or request an accommodation."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient),
	loader: ({ context }) => context.queryClient.ensureQueryData(myFeedbackQuery),
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./admin.exams-PHTc1Aqc.mjs");
var Route$8 = createFileRoute("/_authenticated/admin/exams")({
	head: () => ({ meta: [{ title: "Examination management – DRISHTI" }, {
		name: "description",
		content: "Every examination on the platform."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
	loader: ({ context }) => context.queryClient.ensureQueryData(adminExamsQuery),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./admin.settings-DQhWUcqJ.mjs");
var Route$7 = createFileRoute("/_authenticated/admin/settings")({
	head: () => ({ meta: [{ title: "Platform settings – DRISHTI" }, {
		name: "description",
		content: "Languages, accessibility defaults and system settings."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
	loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./exams.index-Bhp-Arlp.mjs");
var Route$6 = createFileRoute("/_authenticated/exams/")({
	head: () => ({ meta: [{ title: "Exams – DRISHTI" }, {
		name: "description",
		content: "Exams and practice sets assigned to you."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
	loader: ({ context }) => context.queryClient.ensureQueryData(studentHomeQuery),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./results.index-Ctnkgvgt.mjs");
var Route$5 = createFileRoute("/_authenticated/results/")({
	head: () => ({ meta: [{ title: "Results – DRISHTI" }, {
		name: "description",
		content: "Your results, performance charts and study advice."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
	loader: ({ context }) => context.queryClient.ensureQueryData(historyQuery),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./settings.accessibility-D6sk5nMy.mjs");
var Route$4 = createFileRoute("/_authenticated/settings/accessibility")({
	head: () => ({ meta: [{ title: "Accessibility settings – DRISHTI" }, {
		name: "description",
		content: "Theme, contrast, text size, spacing and motion."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./settings.voice-DZNG_mTE.mjs");
var Route$3 = createFileRoute("/_authenticated/settings/voice")({
	head: () => ({ meta: [{ title: "Voice assistant settings – DRISHTI" }, {
		name: "description",
		content: "Speech speed, pitch, volume, voice and microphone behaviour."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./teacher.students-Cx2LOlIx.mjs");
var Route$2 = createFileRoute("/_authenticated/teacher/students")({
	head: () => ({ meta: [{ title: "Student performance – DRISHTI" }, {
		name: "description",
		content: "How each student is doing across your exams."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
	loader: ({ context }) => context.queryClient.ensureQueryData(studentsQuery),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./teacher.exams.index-C9BVhrUV.mjs");
var Route$1 = createFileRoute("/_authenticated/teacher/exams/")({
	head: () => ({ meta: [{ title: "My exams – DRISHTI" }, {
		name: "description",
		content: "Create, schedule and manage your exams."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
	loader: ({ context }) => context.queryClient.ensureQueryData(teacherDashboardQuery),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./teacher.exams.new-BtcHxSSQ.mjs");
var Route = createFileRoute("/_authenticated/teacher/exams/new")({
	head: () => ({ meta: [{ title: "Create exam – DRISHTI" }, {
		name: "description",
		content: "Create and schedule a new exam or practice set."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var IndexRoute = Route$19.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$20
});
var AuthenticatedRouteRoute = Route$18.update({
	id: "/_authenticated",
	getParentRoute: () => Route$20
});
var AuthRoute = Route$17.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$20
});
var ForgotPasswordRoute = Route$16.update({
	id: "/forgot-password",
	path: "/forgot-password",
	getParentRoute: () => Route$20
});
var RegisterRoute = Route$15.update({
	id: "/register",
	path: "/register",
	getParentRoute: () => Route$20
});
var ResetPasswordRoute = Route$14.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$20
});
var AuthenticatedAccountStatusRoute = Route$13.update({
	id: "/account-status",
	path: "/account-status",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDashboardRoute = Route$12.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedHistoryRoute = Route$11.update({
	id: "/history",
	path: "/history",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedProfileRoute = Route$10.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSupportRoute = Route$9.update({
	id: "/support",
	path: "/support",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminActivityRoute = Route$21.update({
	id: "/admin/activity",
	path: "/admin/activity",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminExamsRoute = Route$8.update({
	id: "/admin/exams",
	path: "/admin/exams",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminFeedbackRoute = Route$22.update({
	id: "/admin/feedback",
	path: "/admin/feedback",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminSettingsRoute = Route$7.update({
	id: "/admin/settings",
	path: "/admin/settings",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAdminUsersRoute = Route$23.update({
	id: "/admin/users",
	path: "/admin/users",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedAttemptAttemptIdRoute = Route$24.update({
	id: "/attempt/$attemptId",
	path: "/attempt/$attemptId",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedExamsIndexRoute = Route$6.update({
	id: "/exams/",
	path: "/exams/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedExamsExamIdRoute = Route$25.update({
	id: "/exams/$examId",
	path: "/exams/$examId",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedResultsIndexRoute = Route$5.update({
	id: "/results/",
	path: "/results/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedResultsAttemptIdRoute = Route$26.update({
	id: "/results/$attemptId",
	path: "/results/$attemptId",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSettingsAccessibilityRoute = Route$4.update({
	id: "/settings/accessibility",
	path: "/settings/accessibility",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSettingsVoiceRoute = Route$3.update({
	id: "/settings/voice",
	path: "/settings/voice",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSubmittedAttemptIdRoute = Route$27.update({
	id: "/submitted/$attemptId",
	path: "/submitted/$attemptId",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedTeacherStudentsRoute = Route$2.update({
	id: "/teacher/students",
	path: "/teacher/students",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedTeacherExamsIndexRoute = Route$1.update({
	id: "/teacher/exams/",
	path: "/teacher/exams/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedTeacherExamsNewRoute = Route.update({
	id: "/teacher/exams/new",
	path: "/teacher/exams/new",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedTeacherReviewAttemptIdRoute = Route$28.update({
	id: "/teacher/review/$attemptId",
	path: "/teacher/review/$attemptId",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedTeacherExamsExamIdIndexRoute = Route$29.update({
	id: "/teacher/exams/$examId/",
	path: "/teacher/exams/$examId/",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedRouteRouteChildren = {
	AuthenticatedAccountStatusRoute,
	AuthenticatedDashboardRoute,
	AuthenticatedHistoryRoute,
	AuthenticatedProfileRoute,
	AuthenticatedSupportRoute,
	AuthenticatedAdminActivityRoute,
	AuthenticatedAdminExamsRoute,
	AuthenticatedAdminFeedbackRoute,
	AuthenticatedAdminSettingsRoute,
	AuthenticatedAdminUsersRoute,
	AuthenticatedAttemptAttemptIdRoute,
	AuthenticatedExamsExamIdRoute,
	AuthenticatedResultsAttemptIdRoute,
	AuthenticatedSettingsAccessibilityRoute,
	AuthenticatedSettingsVoiceRoute,
	AuthenticatedSubmittedAttemptIdRoute,
	AuthenticatedTeacherStudentsRoute,
	AuthenticatedExamsIndexRoute,
	AuthenticatedResultsIndexRoute,
	AuthenticatedTeacherExamsNewRoute,
	AuthenticatedTeacherReviewAttemptIdRoute,
	AuthenticatedTeacherExamsIndexRoute,
	AuthenticatedTeacherExamsExamIdLiveRoute: Route$30.update({
		id: "/teacher/exams/$examId/live",
		path: "/teacher/exams/$examId/live",
		getParentRoute: () => AuthenticatedRouteRoute
	}),
	AuthenticatedTeacherExamsExamIdResultsRoute: Route$31.update({
		id: "/teacher/exams/$examId/results",
		path: "/teacher/exams/$examId/results",
		getParentRoute: () => AuthenticatedRouteRoute
	}),
	AuthenticatedTeacherExamsExamIdIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	AuthRoute,
	ForgotPasswordRoute,
	RegisterRoute,
	ResetPasswordRoute
};
var routeTree = Route$20._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient({ defaultOptions: { queries: {
		staleTime: 15e3,
		retry: 1,
		refetchOnWindowFocus: false
	} } });
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0,
		defaultPendingComponent: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoadingBlock, {}),
		defaultPendingMs: 200,
		defaultErrorComponent: RouteError,
		defaultNotFoundComponent: RouteNotFound
	});
};
//#endregion
export { getRouter };
