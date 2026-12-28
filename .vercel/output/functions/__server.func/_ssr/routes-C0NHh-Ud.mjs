import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { E as Presentation, Et as ChartColumn, F as Mic, Lt as Accessibility, N as MonitorSmartphone, Nt as ArrowRight, O as Play, Q as Keyboard, bt as CircleCheck, dt as Contrast, h as ShieldCheck, jt as AudioLines, lt as Ear, m as Sparkles, n as Volume2, o as UserCheck, q as ListChecks, rt as GraduationCap, u as Timer, x as ScanText } from "../_libs/lucide-react.mjs";
import { g as cn, l as Logo, t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { m as useVoiceHandler, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { r as VoicePanel, t as MicButton } from "./voice-panel-CHggHvg8.mjs";
import { t as supabase } from "./client-EpLqxLz0.mjs";
import { t as infoQuery } from "./routes-CiFLGyQb.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C0NHh-Ud.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEMO = [{
	text: "Which planet is known as the Red Planet?",
	options: [
		"Venus",
		"Mars",
		"Jupiter",
		"Saturn"
	]
}, {
	text: "How many days are there in a leap year?",
	options: [
		"364",
		"365",
		"366",
		"367"
	]
}];
var LETTERS = [
	"A",
	"B",
	"C",
	"D"
];
/** A working miniature of the exam screen: the same voice commands, on two sample questions. */
function VoiceDemo() {
	const { speak } = useVoice();
	const [index, setIndex] = (0, import_react.useState)(0);
	const [picked, setPicked] = (0, import_react.useState)({});
	const q = DEMO[index] ?? DEMO[0];
	const read = (i = index) => {
		const item = DEMO[i] ?? DEMO[0];
		speak(`Question ${i + 1} of ${DEMO.length}. ${item.text} ${item.options.map((o, n) => `Option ${LETTERS[n]}: ${o}.`).join(" ")}`, { force: true });
	};
	const go = (i) => {
		if (i < 0 || i >= DEMO.length) {
			speak(i < 0 ? "This is the first question." : "This is the last question.", { force: true });
			return;
		}
		setIndex(i);
		read(i);
	};
	const select = (letter) => {
		const n = LETTERS.indexOf(letter);
		const option = q.options[n];
		if (!option) return;
		setPicked((p) => ({
			...p,
			[index]: letter
		}));
		speak(`Option ${letter}, ${option}, selected.`, { force: true });
	};
	useVoiceHandler((command) => {
		switch (command.type) {
			case "read":
			case "read_options":
			case "start":
				read();
				return true;
			case "next":
				go(index + 1);
				return true;
			case "previous":
				go(index - 1);
				return true;
			case "goto":
				go(command.number - 1);
				return true;
			case "select":
				if (LETTERS.includes(command.option)) select(command.option);
				else speak("Say select option A, B, C or D.", { force: true });
				return true;
			case "help":
				speak("In this demonstration you can say: read question, select option B, next question, and previous question.", { force: true });
				return true;
			default: return false;
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-[1.2fr_1fr]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm font-bold uppercase tracking-widest text-primary",
					children: [
						"Question ",
						index + 1,
						" of ",
						DEMO.length
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mt-2 text-2xl font-bold",
					children: q.text
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					role: "radiogroup",
					"aria-label": "Answer options",
					className: "mt-5 grid gap-3",
					children: q.options.map((o, n) => {
						const letter = LETTERS[n] ?? "A";
						const on = picked[index] === letter;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							role: "radio",
							"aria-checked": on,
							onClick: () => select(letter),
							className: cn("flex min-h-14 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-lg font-medium", on ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background hover:border-primary"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								className: cn("grid size-9 shrink-0 place-items-center rounded-lg font-bold", on ? "bg-primary text-primary-foreground" : "bg-muted"),
								children: on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-5" }) : letter
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "sr-only",
								children: [
									"Option ",
									letter,
									": "
								]
							}), o] })]
						}, o);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							size: "lg",
							onClick: () => read(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { "aria-hidden": "true" }), "Hear the question"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							size: "lg",
							variant: "outline",
							onClick: () => go(index - 1),
							children: "Previous"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							size: "lg",
							variant: "outline",
							onClick: () => go(index + 1),
							children: "Next"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl bg-navy p-6 text-navy-foreground",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-lg font-bold",
						children: "Try saying"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-2 text-base",
						children: [
							"Read question",
							"Select option B",
							"Next question",
							"Previous question"
						].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-lg border border-navy-foreground/30 px-3 py-2 font-medium",
							children: [
								"“",
								c,
								"”"
							]
						}, c))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicButton, { className: "mt-4 w-full border-navy-foreground/60 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground" })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoicePanel, { placeholder: "Or type: select option B" })]
		})]
	});
}
var STEPS = [
	{
		icon: UserCheck,
		title: "Sign in with spoken guidance",
		text: "Every field is announced. Choose your voice speed, language and text size once and DRISHTI remembers them."
	},
	{
		icon: Ear,
		title: "Listen to each question",
		text: "Questions and options are read aloud automatically. Say “repeat question” as often as you like."
	},
	{
		icon: Mic,
		title: "Answer by voice or keyboard",
		text: "Say “select option B”, or dictate a written answer. Every answer is saved the moment you give it."
	},
	{
		icon: ListChecks,
		title: "Review and submit yourself",
		text: "Hear how many questions are answered, jump to any question by number, then confirm and submit."
	}
];
var FEATURES = [
	{
		icon: AudioLines,
		title: "Complete voice control",
		text: "Start, navigate, answer, bookmark, check the time and submit using spoken commands."
	},
	{
		icon: Volume2,
		title: "Adjustable speech",
		text: "Change speed, pitch, volume and voice. Interrupt speech at any moment with Escape."
	},
	{
		icon: Keyboard,
		title: "Keyboard only, no traps",
		text: "Every control is reachable with Tab, with visible focus and single-key exam shortcuts."
	},
	{
		icon: ScanText,
		title: "Screen reader and braille ready",
		text: "Semantic pages, live announcements and plain-text questions that refreshable braille displays can show."
	},
	{
		icon: Contrast,
		title: "High contrast and large text",
		text: "Light, dark and high-contrast themes, text up to 200 percent, and wider letter spacing."
	},
	{
		icon: Timer,
		title: "Spoken timer warnings",
		text: "Announcements at 15, 5 and 1 minute, plus approved extra time applied automatically."
	},
	{
		icon: ShieldCheck,
		title: "Fair and private",
		text: "Timing and marking happen on the server. No camera is required and assistive technology is never penalised."
	},
	{
		icon: Sparkles,
		title: "AI that respects exam rules",
		text: "Explanations and study advice in practice mode only. During a real exam the AI gives no hints."
	},
	{
		icon: MonitorSmartphone,
		title: "Phone, tablet and desktop",
		text: "The same accessible experience on any screen size."
	}
];
function Landing() {
	const { data } = useSuspenseQuery(infoQuery);
	const { speak } = useVoice();
	const [signedIn, setSignedIn] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		supabase.auth.getSession().then(({ data: s }) => setSignedIn(!!s.session));
	}, []);
	const stats = [
		{
			value: data.stats.students,
			label: "Students registered"
		},
		{
			value: data.stats.teachers,
			label: "Teachers"
		},
		{
			value: data.stats.exams,
			label: "Exams and practice sets"
		},
		{
			value: data.stats.attempts,
			label: "Exams completed"
		},
		{
			value: data.stats.answers,
			label: "Answers recorded"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main",
				className: "sr-only z-50 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3",
				children: "Skip to main content"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "bg-hero text-navy-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5 sm:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { onDark: true }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						"aria-label": "Main",
						className: "flex items-center gap-2",
						children: signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "onNavy",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/dashboard",
								children: "Open dashboard"
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "ghost",
							className: "text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/auth",
								children: "Sign in"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "onNavy",
							className: "hidden sm:inline-flex",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register",
								children: "Create account"
							})
						})] })
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					id: "main",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-28 lg:pt-16",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "animate-rise",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "inline-flex items-center gap-2 rounded-full border border-navy-foreground/40 px-4 py-1.5 text-sm font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Accessibility, {
										"aria-hidden": "true",
										className: "size-4"
									}), "AI Accessible Exam Portal"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "mt-5 text-4xl font-extrabold leading-[1.08] sm:text-6xl",
									children: "Every student deserves an equal opportunity."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-5 max-w-xl text-lg text-navy-foreground/90 sm:text-xl",
									children: "DRISHTI lets blind and visually impaired students sit online exams on their own: listen to the question, answer by voice, and submit without sighted help."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-8 flex flex-wrap gap-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "lg",
											variant: "onNavy",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
												to: signedIn ? "/dashboard" : "/register",
												children: [signedIn ? "Open dashboard" : "Get started free", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { "aria-hidden": "true" })]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											size: "lg",
											variant: "outlineNavy",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
												href: "#demo",
												children: "Try the voice demo"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											size: "lg",
											variant: "outlineNavy",
											onClick: () => void speak("Welcome to DRISHTI, the accessible exam portal. Every student deserves an equal opportunity. Here you can take exams by voice, keyboard or screen reader. Press Tab to reach the Get started button, or the Sign in link at the top of the page.", { force: true }),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { "aria-hidden": "true" }), "Read this page aloud"]
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							"aria-hidden": "true",
							className: "animate-rise rounded-3xl border border-navy-foreground/20 bg-navy-foreground/10 p-5 backdrop-blur-sm sm:p-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between text-sm font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "General Science · Question 3 of 8" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-navy-foreground px-3 py-1 text-navy",
										children: "24:10 left"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-xl font-bold",
									children: "Which gas is released when zinc reacts with dilute hydrochloric acid?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4 grid gap-2",
									children: [
										"Oxygen",
										"Chlorine",
										"Hydrogen",
										"Carbon dioxide"
									].map((o, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: `flex items-center gap-3 rounded-xl border px-4 py-3 ${i === 2 ? "border-navy-foreground bg-navy-foreground text-navy" : "border-navy-foreground/30"}`,
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-bold",
											children: "ABCD"[i]
										}), o]
									}, o))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 flex items-center gap-3 rounded-xl border border-navy-foreground/30 px-4 py-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid size-10 place-items-center rounded-full bg-navy-foreground text-navy",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { className: "size-5" })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: "“Select option C” · “Next question”"
									})]
								})
							]
						})]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "stats-heading",
				className: "mx-auto -mt-10 max-w-7xl px-5 sm:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "stats-heading",
						className: "sr-only",
						children: "Platform statistics"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
						className: "grid grid-cols-2 gap-3 rounded-3xl border border-border bg-card p-5 shadow-soft sm:grid-cols-5 sm:p-7",
						children: stats.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col-reverse text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-sm font-medium text-muted-foreground",
								children: s.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "font-display text-3xl font-extrabold text-primary sm:text-4xl",
								children: s.value.toLocaleString("en-IN")
							})]
						}, s.label))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-center text-sm text-muted-foreground",
						children: "Live figures from this platform."
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				"aria-labelledby": "intro-heading",
				className: "mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-10 lg:grid-cols-2 lg:items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-bold uppercase tracking-widest text-primary",
							children: "Why DRISHTI"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "intro-heading",
							className: "mt-2 text-3xl font-extrabold sm:text-4xl",
							children: "An exam hall where sight is not required"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-lg text-muted-foreground",
							children: "Most online exams assume the student can see the screen. Blind students are then given a scribe, who reads the paper and writes for them, which costs them privacy, pace and independence."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-lg text-muted-foreground",
							children: "Drishti means vision. The portal reads every question aloud, understands spoken answers, and keeps the student informed about time and progress, so the result reflects what they know and nothing else."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [
							{
								title: "Independence",
								text: "No scribe or reader is needed at any step, from sign-in to submission."
							},
							{
								title: "Equal time",
								text: "Approved extra time is added automatically and enforced by the server."
							},
							{
								title: "Privacy",
								text: "Answers stay between the student and the examiner. No camera is required."
							},
							{
								title: "Confidence",
								text: "Practice sets with spoken explanations build familiarity before the real exam."
							}
						].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-lg font-bold",
								children: b.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-muted-foreground",
								children: b.text
							})]
						}, b.title))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				"aria-labelledby": "how-heading",
				className: "bg-secondary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-bold uppercase tracking-widest text-primary",
							children: "How it works"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "how-heading",
							className: "mt-2 text-3xl font-extrabold sm:text-4xl",
							children: "Four steps, all of them possible without seeing the screen"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
							className: "mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
							children: STEPS.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-2xl bg-card p-6 shadow-soft",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											"aria-hidden": "true",
											className: "grid size-11 place-items-center rounded-xl bg-brand text-primary-foreground",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "size-5" })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "font-display text-sm font-bold uppercase tracking-widest text-muted-foreground",
											children: ["Step ", i + 1]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-4 text-lg font-bold",
										children: s.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-muted-foreground",
										children: s.text
									})
								]
							}, s.title))
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "demo",
				"aria-labelledby": "demo-heading",
				className: "mx-auto max-w-7xl scroll-mt-6 px-5 py-16 sm:px-8 sm:py-24",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm font-bold uppercase tracking-widest text-primary",
						children: "Voice examination demonstration"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "demo-heading",
						className: "mt-2 text-3xl font-extrabold sm:text-4xl",
						children: "Try it now, no account needed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-2xl text-lg text-muted-foreground",
						children: "This is the real exam voice engine on two sample questions. Turn on the microphone and speak, or type a command if your browser has no speech recognition."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceDemo, {})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				"aria-labelledby": "features-heading",
				className: "bg-navy text-navy-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-bold uppercase tracking-widest text-navy-foreground/80",
							children: "Accessibility features"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "features-heading",
							className: "mt-2 text-3xl font-extrabold sm:text-4xl",
							children: "Built to WCAG 2.2 AA principles from the first line"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
							children: FEATURES.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-2xl border border-navy-foreground/25 p-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(f.icon, {
										"aria-hidden": "true",
										className: "size-7"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-3 text-lg font-bold",
										children: f.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-navy-foreground/85",
										children: f.text
									})
								]
							}, f.title))
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "roles-heading",
				className: "mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "roles-heading",
					className: "text-3xl font-extrabold sm:text-4xl",
					children: "For students and for teachers"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid gap-6 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-3xl border border-border bg-card p-7 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, {
								"aria-hidden": "true",
								className: "size-9 text-primary"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-3 text-2xl font-bold",
								children: "Students"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-4 list-disc space-y-2 pl-5 text-lg text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Hear your dashboard, exams and results read aloud." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Answer multiple-choice, true or false, fill-in-the-blank and written questions by voice." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Practise with AI explanations and get advice on your weak topics." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Hear your marks and download a plain-text result report." })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								className: "mt-6",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/register",
									children: "Register as a student"
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-3xl border border-border bg-card p-7 shadow-soft",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Presentation, {
								"aria-hidden": "true",
								className: "size-9 text-primary"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-3 text-2xl font-bold",
								children: "Teachers"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-4 list-disc space-y-2 pl-5 text-lg text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Create and schedule exams with marks, negative marking and time limits." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Generate question sets with AI or upload an existing question paper." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Watch live progress and grant extra time during an exam." }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Review written answers with AI suggestions, then publish results and reports." })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								variant: "outline",
								className: "mt-6",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/register",
									children: "Register as a teacher"
								})
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				"aria-labelledby": "cta-heading",
				className: "mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-3xl bg-hero px-6 py-12 text-center text-navy-foreground sm:px-12 sm:py-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, {
							"aria-hidden": "true",
							className: "mx-auto size-10"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "cta-heading",
							className: "mx-auto mt-4 max-w-2xl text-3xl font-extrabold sm:text-4xl",
							children: "Give every student the same exam, and the same chance"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-wrap justify-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								variant: "onNavy",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/register",
									children: "Create a free account"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "lg",
								variant: "outlineNavy",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/auth",
									children: "Sign in"
								})
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "border-t border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-muted-foreground",
						children: "Every student deserves an equal opportunity."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						"aria-label": "Footer",
						className: "flex flex-wrap gap-x-6 gap-y-2 font-semibold",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/auth",
								className: "underline underline-offset-4",
								children: "Sign in"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register",
								className: "underline underline-offset-4",
								children: "Create account"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#demo",
								className: "underline underline-offset-4",
								children: "Voice demo"
							})
						]
					})]
				})
			})
		]
	});
}
//#endregion
export { Landing as component };
