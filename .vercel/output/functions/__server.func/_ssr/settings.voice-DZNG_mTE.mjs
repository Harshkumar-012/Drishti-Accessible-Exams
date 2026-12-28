import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { O as Play } from "../_libs/lucide-react.mjs";
import { t as Button, u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { i as usePrefs } from "./prefs-provider-WcR2B4zf.mjs";
import { p as useVoice, t as EXAM_HELP } from "./voice-provider-JiRZD6_l.mjs";
import { i as useSavePrefs } from "./use-me-CGYLwQp1.mjs";
import { n as Label } from "./label-CAwhmD-q.mjs";
import { r as VoicePanel } from "./voice-panel-CHggHvg8.mjs";
import { a as ToggleRow } from "./form-field-DS06P0Sd.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-ZcL3eVZy.mjs";
import { t as Slider } from "./slider-CrGINMwz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.voice-DZNG_mTE.js
var import_jsx_runtime = require_jsx_runtime();
var SAMPLE = "This is how DRISHTI will read your questions. Question 1. Which planet is known as the Red Planet? Option A: Venus. Option B: Mars.";
function VoiceSettings() {
	const { prefs, language } = usePrefs();
	const save = useSavePrefs();
	const { speak, voices, ttsSupported, sttSupported } = useVoice();
	const base = language.split("-")[0] ?? "en";
	const matching = voices.filter((v) => v.lang.startsWith(base));
	const list = matching.length ? matching : voices;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Voice assistant settings",
		description: "How DRISHTI speaks to you and listens to you. Changes are saved to your account."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "speech-heading",
				className: "space-y-6 rounded-2xl border border-border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "speech-heading",
						className: "text-xl font-bold",
						children: "Speech"
					}),
					!ttsSupported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "rounded-xl bg-muted p-4",
						children: "This browser has no built-in voice. Messages are sent to your screen reader instead."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
						label: "Built-in voice",
						description: "DRISHTI reads pages, questions and confirmations aloud. Turn off if your screen reader already does this.",
						checked: prefs.voice_enabled,
						onChange: (v) => save({ voice_enabled: v })
					}),
					[
						{
							key: "speech_rate",
							label: "Speaking speed",
							min: .5,
							max: 2,
							step: .1,
							format: (v) => `${v.toFixed(1)}×`
						},
						{
							key: "speech_pitch",
							label: "Pitch",
							min: 0,
							max: 2,
							step: .1,
							format: (v) => v.toFixed(1)
						},
						{
							key: "speech_volume",
							label: "Volume",
							min: 0,
							max: 1,
							step: .05,
							format: (v) => `${Math.round(v * 100)}%`
						}
					].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-3 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							id: `${s.key}-label`,
							className: "text-base font-semibold",
							children: s.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("output", {
							className: "font-display text-xl font-extrabold text-primary",
							children: s.format(prefs[s.key])
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
						"aria-labelledby": `${s.key}-label`,
						min: s.min,
						max: s.max,
						step: s.step,
						value: [prefs[s.key]],
						onValueChange: ([v]) => v !== void 0 && save({ [s.key]: v })
					})] }, s.key)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "voice-select",
							className: "mb-1.5 block text-base font-semibold",
							children: "Voice"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
							value: prefs.voice_uri || "default",
							onValueChange: (v) => save({ voice_uri: v === "default" ? "" : v }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
								id: "voice-select",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
								value: "default",
								children: "Automatic for your language"
							}), list.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
								value: v.voiceURI,
								children: [
									v.name,
									" (",
									v.lang,
									")"
								]
							}, v.voiceURI))] })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1.5 text-sm text-muted-foreground",
							children: "Voices come from your device. Your language is set on the Profile page."
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						size: "lg",
						onClick: () => void speak(SAMPLE, { force: true }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { "aria-hidden": "true" }), " Test the voice"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "listen-heading",
					className: "space-y-4 rounded-2xl border border-border bg-card p-6 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "listen-heading",
							className: "text-xl font-bold",
							children: "Listening and announcements"
						}),
						!sttSupported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "rounded-xl bg-muted p-4",
							children: "This browser has no speech recognition. Typed commands and keyboard shortcuts still work. Voice input works in Chrome and Edge."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
							label: "Keep listening",
							description: "The microphone stays on after each command. When off, it listens for one command each time you press Alt and V.",
							checked: prefs.continuous_listening,
							onChange: (v) => save({ continuous_listening: v })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
							label: "Read pages and questions automatically",
							description: "Each page and each new question is read as soon as it opens.",
							checked: prefs.auto_read,
							onChange: (v) => save({ auto_read: v })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "announce-select",
								className: "mb-1.5 block text-base font-semibold",
								children: "Announce the time remaining"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
								value: String(prefs.timer_announce_minutes),
								onValueChange: (v) => save({ timer_announce_minutes: Number(v) }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
									id: "announce-select",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "0",
										children: "Only the 15, 5 and 1 minute warnings"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "5",
										children: "Every 5 minutes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "10",
										children: "Every 10 minutes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "15",
										children: "Every 15 minutes"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
										value: "30",
										children: "Every 30 minutes"
									})
								] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-sm text-muted-foreground",
								children: "Warnings at 15, 5 and 1 minute are always spoken."
							})
						] })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "try-heading",
					className: "rounded-2xl border border-border bg-card p-6 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "try-heading",
						className: "mb-3 text-xl font-bold",
						children: "Try the microphone"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoicePanel, {
						compact: true,
						placeholder: "For example: open dashboard"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "commands-heading",
				className: "rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "commands-heading",
						className: "text-xl font-bold",
						children: "Voice commands"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							["Start exam", "Opens or continues an exam"],
							["Read question / Repeat question", "Reads the current question"],
							["Next question / Previous question", "Moves between questions"],
							["Go to question number 5", "Jumps to a question"],
							["Select option A", "Chooses an answer"],
							["Select true / Select false", "Answers a true or false question"],
							["Start dictation / Stop dictation", "Speaks a written answer"],
							["Answer, then your words", "Fills in a blank"],
							["Save answer", "Saves immediately"],
							["Bookmark", "Marks a question for review"],
							["Time remaining", "Says how long is left"],
							["Status", "Says what is answered"],
							["Submit exam, then Confirm", "Finishes the exam"],
							["Stop speaking", "Interrupts the voice"],
							["Help", "Lists the commands"]
						].map(([c, d]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "border-b border-border py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-bold",
								children: [
									"“",
									c,
									"”"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block text-sm text-muted-foreground",
								children: d
							})]
						}, c))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						className: "mt-4",
						onClick: () => void speak(EXAM_HELP, { force: true }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { "aria-hidden": "true" }), " Hear the exam commands"]
					})
				]
			})
		]
	})] });
}
//#endregion
export { VoiceSettings as component };
