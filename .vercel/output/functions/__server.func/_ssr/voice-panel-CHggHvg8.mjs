import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as Plus, F as Mic, I as MicOff, K as LoaderCircle, P as Minus, Q as Keyboard, T as RefreshCw, et as Info, j as Pause, n as Volume2, p as Square, v as Send, w as Repeat } from "../_libs/lucide-react.mjs";
import { g as cn, t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { i as usePrefs } from "./prefs-provider-WcR2B4zf.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { n as Label, t as Input } from "./label-CAwhmD-q.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/voice-panel-CHggHvg8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STATE_TEXT = {
	off: "off",
	starting: "starting, waiting for permission",
	listening: "on and listening",
	reconnecting: "disconnected, reconnecting",
	paused: "paused while this tab is in the background",
	denied: "blocked by the browser",
	"no-microphone": "no microphone found",
	failed: "stopped after repeated errors",
	unsupported: "not available in this browser"
};
function StateIcon({ state }) {
	if (state === "listening") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
		"aria-hidden": "true",
		className: "size-5 shrink-0"
	});
	if (state === "starting" || state === "reconnecting") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
		"aria-hidden": "true",
		className: "size-5 shrink-0 animate-spin"
	});
	if (state === "paused") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
		"aria-hidden": "true",
		className: "size-5 shrink-0"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, {
		"aria-hidden": "true",
		className: "size-5 shrink-0"
	});
}
function MicButton({ className, size = "default" }) {
	const { listening, micState, toggleListening, sttSupported } = useVoice();
	const label = listening ? micState === "listening" ? "Microphone on" : micState === "paused" ? "Microphone paused" : "Microphone connecting" : sttSupported ? "Turn microphone on" : "Voice input unavailable";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		type: "button",
		size,
		variant: listening ? "default" : "outline",
		"aria-pressed": listening,
		onClick: toggleListening,
		className: cn(micState === "listening" && "animate-mic", className),
		title: "Alt + V",
		children: [listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { "aria-hidden": "true" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, { "aria-hidden": "true" }), label]
	});
}
/** The voice controls: a large microphone button, its status, help, repeat, restart, speed and language. */
function VoiceDock({ className }) {
	const { listening, micState, micError, toggleListening, restartListening, sttSupported, speaking, stopSpeaking, runText, changeRate, changeLanguage } = useVoice();
	const { prefs, language } = usePrefs();
	const hindi = language.startsWith("hi");
	const problem = micState === "denied" || micState === "no-microphone" || micState === "failed" || micState === "unsupported";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Voice controls",
		className: cn("space-y-3", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				size: "lg",
				variant: listening ? "default" : "outline",
				"aria-pressed": listening,
				onClick: toggleListening,
				title: "Alt + V",
				className: cn("h-16 w-full text-lg", micState === "listening" && "animate-mic"),
				children: [listening ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
					"aria-hidden": "true",
					className: "size-6"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MicOff, {
					"aria-hidden": "true",
					className: "size-6"
				}), listening ? "Voice mode is on" : "Turn on voice mode"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				role: "status",
				"aria-live": "polite",
				"data-testid": "mic-status",
				className: cn("flex items-center gap-2 rounded-lg border-2 px-3 py-2 font-semibold", problem ? "border-destructive" : listening ? "border-primary" : "border-border"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StateIcon, { state: micState }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Microphone: ", STATE_TEXT[micState]] })]
			}),
			micError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "rounded-lg border-2 border-destructive px-3 py-2 text-sm font-medium text-destructive",
				children: micError
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => runText("help"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, { "aria-hidden": "true" }), "Voice help"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						onClick: () => runText("repeat"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Repeat, { "aria-hidden": "true" }), "Repeat"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						onClick: restartListening,
						disabled: !sttSupported,
						className: "col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { "aria-hidden": "true" }), "Restart voice recognition"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						variant: "outline",
						onClick: stopSpeaking,
						disabled: !speaking,
						title: "Escape",
						className: "col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, { "aria-hidden": "true" }), "Stop speaking"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "group",
				"aria-label": "Speech speed",
				className: "flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "icon",
						"aria-label": "Speak slower",
						disabled: prefs.speech_rate <= .5,
						onClick: () => changeRate(-.2),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { "aria-hidden": "true" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex-1 text-center font-semibold",
						children: [
							"Speed ",
							prefs.speech_rate.toFixed(1),
							"×"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "icon",
						"aria-label": "Speak faster",
						disabled: prefs.speech_rate >= 2,
						onClick: () => changeRate(.2),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { "aria-hidden": "true" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "group",
				"aria-label": "Voice language",
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: hindi ? "outline" : "default",
					"aria-pressed": !hindi,
					onClick: () => changeLanguage("en"),
					children: "English"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: hindi ? "default" : "outline",
					"aria-pressed": hindi,
					lang: "hi",
					onClick: () => changeLanguage("hi"),
					children: "हिंदी"
				})]
			})
		]
	});
}
/** Voice controls plus the manual fallback: a typed command box and a text log of speech. */
function VoicePanel({ placeholder = "Type a command, for example: open exams", compact = false }) {
	const { lastHeard, status, sttSupported, ttsSupported, runText } = useVoice();
	const [text, setText] = (0, import_react.useState)("");
	const id = (0, import_react.useId)();
	const submit = (e) => {
		e.preventDefault();
		if (!text.trim()) return;
		runText(text);
		setText("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("space-y-3", !compact && "rounded-2xl border border-border bg-card p-4 shadow-soft"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoiceDock, {}),
			!sttSupported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "This browser has no speech recognition. Typed commands and keyboard shortcuts work everywhere; voice input works in Chrome and Edge."
			}),
			!ttsSupported && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "This browser has no built-in voice. Messages are sent to your screen reader instead."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "space-y-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Label, {
					htmlFor: id,
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Keyboard, {
						"aria-hidden": "true",
						className: "size-4"
					}), "Type a command"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id,
						value: text,
						onChange: (e) => setText(e.target.value),
						placeholder,
						autoComplete: "off"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						size: "icon",
						"aria-label": "Run command",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { "aria-hidden": "true" })
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid gap-2 text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg bg-muted px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", {
						className: "flex items-center gap-1.5 font-semibold text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
							"aria-hidden": "true",
							className: "size-4"
						}), "Last heard"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "text-foreground",
						children: lastHeard || "Nothing yet"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg bg-muted px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", {
						className: "flex items-center gap-1.5 font-semibold text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
							"aria-hidden": "true",
							className: "size-4"
						}), "Last spoken"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
						className: "text-foreground",
						children: status || "Nothing yet"
					})]
				})]
			})
		]
	});
}
//#endregion
export { VoiceDock as n, VoicePanel as r, MicButton as t };
