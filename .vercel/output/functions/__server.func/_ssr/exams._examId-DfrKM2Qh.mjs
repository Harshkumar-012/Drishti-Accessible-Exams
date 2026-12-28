import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { K as LoaderCircle, Pt as ArrowLeft, Z as Languages, n as Volume2, vt as CirclePlay } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, m as StatusBadge, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { r as QUESTION_TYPE_LABEL } from "./prefs-provider-WcR2B4zf.mjs";
import { f as usePageSummary, m as useVoiceHandler, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { u as translateText } from "./account.functions-iDpmlszU.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { r as useMe } from "./use-me-CGYLwQp1.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
import { l as startAttempt, n as examIntroQuery } from "./queries-C338C8g7.mjs";
import { t as Route } from "./exams._examId-CaL0XOYR.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/exams._examId-DfrKM2Qh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ExamIntro() {
	const { examId } = Route.useParams();
	const { data: exam } = useSuspenseQuery(examIntroQuery(examId));
	const me = useMe();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const { speak } = useVoice();
	const start = useServerFn(startAttempt);
	const translate = useServerFn(translateText);
	const [language, setLanguage] = (0, import_react.useState)("Hindi");
	const [translated, setTranslated] = (0, import_react.useState)("");
	const kind = exam.mode === "practice" ? "practice set" : "exam";
	const rules = [
		`${exam.questionCount} questions worth ${exam.totalMarks} marks in total.`,
		`You have ${exam.allowedMinutes} minutes${exam.extraTimePercent ? `, which includes your ${exam.extraTimePercent} percent extra time` : ""}. The clock starts when you press Start and keeps running on the server, even if you close the page.`,
		exam.negativeMarks > 0 ? `Each wrong multiple-choice or true or false answer loses ${exam.negativeMarks} marks. Unanswered questions lose nothing.` : "There is no negative marking.",
		"Every answer is saved automatically. When the time ends, the exam is submitted for you with all saved answers.",
		exam.allowPause ? `You may pause for up to ${exam.maxPauseMinutes} minutes in total.` : "This exam cannot be paused.",
		exam.mode === "practice" ? "Because this is practice, you can ask for an explanation of any question." : "During the exam the assistant reads questions and follows commands, but it never gives hints or answers.",
		exam.showResultInstantly ? "Your result is shown as soon as you submit." : "Your result is announced after your teacher reviews the answers."
	];
	const summary = `${exam.title}. ${exam.subject} ${kind}, set by ${exam.teacher}. ${rules.join(" ")} ${exam.instructions ? `Instructions from your teacher: ${exam.instructions}` : ""} ${exam.state === "available" ? `Say start exam, or press the Start ${kind} button, when you are ready.` : exam.state === "in_progress" ? "You already started. Say start exam to continue." : ""}`;
	usePageSummary(summary);
	const begin = useMutation({
		mutationFn: () => start({ data: { id: exam.id } }),
		onSuccess: async (r) => {
			await queryClient.invalidateQueries({ queryKey: ["student"] });
			navigate({
				to: "/attempt/$attemptId",
				params: { attemptId: r.attemptId }
			});
		},
		onError: (e) => {
			const message = errorMessage(e, "The exam could not be started.");
			toast.error(message);
			speak(message);
		}
	});
	const doTranslate = useMutation({
		mutationFn: () => translate({ data: {
			examId: exam.id,
			language
		} }),
		onSuccess: (r) => {
			setTranslated(r.text);
			speak(`Instructions in ${language} are shown on the page.`);
		},
		onError: (e) => toast.error(errorMessage(e, "The instructions could not be translated."))
	});
	const canStart = exam.state === "available" || exam.state === "in_progress";
	useVoiceHandler((command) => {
		if (command.type === "start" || command.type === "confirm") {
			if (canStart && !begin.isPending) begin.mutate();
			else speak(exam.state === "completed" ? "You have already submitted this exam." : exam.state === "upcoming" ? "This exam has not opened yet." : "This exam is closed.");
			return true;
		}
		if (command.type === "read" || command.type === "read_instructions") {
			speak(summary);
			return true;
		}
		return false;
	});
	const otherLanguages = me.settings.languages.filter((l) => l.enabled && !l.code.startsWith("en"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "link",
			className: "mb-2 px-0",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/exams",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { "aria-hidden": "true" }), " All exams"]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: `${exam.subject} · ${kind}`,
			title: exam.title,
			...exam.description ? { description: exam.description } : {}
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-[1.4fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "rules-heading",
				className: "rounded-2xl border border-border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex flex-wrap items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: exam.state }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-muted-foreground",
							children: ["Set by ", exam.teacher]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "rules-heading",
						className: "text-xl font-bold",
						children: "Before you start"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 list-disc space-y-2 pl-5 text-lg",
						children: rules.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: r }, r))
					}),
					exam.instructions && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-6 text-xl font-bold",
							children: "Instructions from your teacher"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-line text-lg",
							children: exam.instructions
						}),
						otherLanguages.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap items-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								htmlFor: "translate-language",
								className: "mb-1.5 block font-semibold",
								children: "Translate instructions into"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: language,
								onValueChange: setLanguage,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									id: "translate-language",
									className: "w-48",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: otherLanguages.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
									value: l.label,
									children: l.label
								}, l.code)) })]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: "outline",
								disabled: doTranslate.isPending,
								onClick: () => doTranslate.mutate(),
								children: [doTranslate.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
									"aria-hidden": "true",
									className: "animate-spin"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Languages, { "aria-hidden": "true" }), doTranslate.isPending ? "Translating…" : "Translate"]
							})]
						}),
						translated && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "status",
							className: "mt-4 rounded-xl bg-muted p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
								className: "font-bold",
								children: ["Instructions in ", language]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 whitespace-pre-line text-lg",
								children: translated
							})]
						})
					] })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				"aria-label": "Exam summary",
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "grid grid-cols-2 gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft",
					children: [[
						["Time allowed", `${exam.allowedMinutes} min`],
						["Questions", String(exam.questionCount)],
						["Total marks", String(exam.totalMarks)],
						["Negative marking", exam.negativeMarks > 0 ? `−${exam.negativeMarks}` : "None"],
						...exam.startsAt ? [["Opens", formatDate(exam.startsAt, true)]] : [],
						...exam.endsAt ? [["Closes", formatDate(exam.endsAt, true)]] : []
					].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
						className: "text-sm font-medium text-muted-foreground",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "font-display text-xl font-extrabold",
						children: v
					})] }, k)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-sm font-medium text-muted-foreground",
							children: "Question types"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-medium",
							children: Object.entries(exam.typeCounts).map(([t, n]) => `${n} ${(QUESTION_TYPE_LABEL[t] ?? t).toLowerCase()}`).join(", ") || "None yet"
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl bg-navy p-5 text-navy-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outlineNavy",
							className: "w-full",
							onClick: () => void speak(summary, { force: true }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { "aria-hidden": "true" }), " Read instructions aloud"]
						}),
						canStart ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							size: "lg",
							variant: "onNavy",
							className: "mt-3 w-full",
							disabled: begin.isPending,
							onClick: () => begin.mutate(),
							children: [begin.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								"aria-hidden": "true",
								className: "animate-spin"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { "aria-hidden": "true" }), begin.isPending ? "Starting…" : exam.state === "in_progress" ? `Continue ${kind}` : `Start ${kind}`]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "mt-3 text-lg font-semibold",
							children: exam.state === "completed" ? "You have already submitted this exam." : exam.state === "upcoming" ? `This exam opens on ${formatDate(exam.startsAt, true)}.` : "This exam is closed."
						}),
						exam.lastAttemptId && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outlineNavy",
							className: "mt-3 w-full",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/results/$attemptId",
								params: { attemptId: exam.lastAttemptId },
								children: "View your last result"
							})
						})
					]
				})]
			})]
		})
	] });
}
//#endregion
export { ExamIntro as component };
