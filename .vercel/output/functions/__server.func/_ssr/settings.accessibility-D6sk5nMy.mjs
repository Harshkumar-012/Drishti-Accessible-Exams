import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { C as RotateCcw, M as Moon, dt as Contrast, f as Sun } from "../_libs/lucide-react.mjs";
import { t as Button, u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { i as usePrefs, t as DEFAULT_PREFS } from "./prefs-provider-WcR2B4zf.mjs";
import { p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { i as useSavePrefs } from "./use-me-CGYLwQp1.mjs";
import { n as Label } from "./label-CAwhmD-q.mjs";
import { a as ToggleRow } from "./form-field-DS06P0Sd.mjs";
import { n as RadioGroupItem, t as RadioGroup } from "./radio-group-CbCLjoiQ.mjs";
import { t as Slider } from "./slider-CrGINMwz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings.accessibility-D6sk5nMy.js
var import_jsx_runtime = require_jsx_runtime();
function AccessibilitySettings() {
	const { prefs } = usePrefs();
	const save = useSavePrefs();
	const { speak } = useVoice();
	const change = (next, spoken) => {
		save(next);
		speak(spoken);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Accessibility settings",
		description: "Changes apply at once and are saved to your account, so they follow you to any device.",
		actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: "outline",
			onClick: () => change({
				theme: DEFAULT_PREFS.theme,
				high_contrast: false,
				font_scale: 1,
				spacing: "normal",
				reduced_motion: false
			}, "Display settings reset."),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { "aria-hidden": "true" }), " Reset display"]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "display-heading",
				className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "display-heading",
						className: "text-xl font-bold",
						children: "Colours"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "Theme"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
						value: prefs.theme,
						onValueChange: (v) => change({ theme: v }, `${v} theme on.`),
						className: "grid grid-cols-2 gap-3",
						children: [{
							value: "light",
							label: "Light",
							icon: Sun
						}, {
							value: "dark",
							label: "Dark",
							icon: Moon
						}].map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: `theme-${o.value}`,
							className: "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-border px-4 py-3 font-semibold has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent has-data-[state=checked]:text-accent-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
									id: `theme-${o.value}`,
									value: o.value
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(o.icon, {
									"aria-hidden": "true",
									className: "size-5"
								}),
								o.label
							]
						}, o.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
						label: "High contrast",
						description: "Black background, white text and yellow highlights.",
						checked: prefs.high_contrast,
						onChange: (v) => change({ high_contrast: v }, `High contrast ${v ? "on" : "off"}.`)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
						label: "Reduce motion",
						description: "Turns off animations and transitions.",
						checked: prefs.reduced_motion,
						onChange: (v) => change({ reduced_motion: v }, `Reduced motion ${v ? "on" : "off"}.`)
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "text-heading",
				className: "space-y-6 rounded-2xl border border-border bg-card p-6 shadow-soft",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "text-heading",
						className: "text-xl font-bold",
						children: "Text"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								id: "size-label",
								className: "text-base font-semibold",
								children: "Text size"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("output", {
								className: "font-display text-xl font-extrabold text-primary",
								children: [Math.round(prefs.font_scale * 100), "%"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
							"aria-labelledby": "size-label",
							min: .85,
							max: 2,
							step: .05,
							value: [prefs.font_scale],
							onValueChange: ([v]) => v !== void 0 && save({ font_scale: v }),
							onValueCommit: ([v]) => v !== void 0 && void speak(`Text size ${Math.round(v * 100)} percent.`)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [
								1,
								1.25,
								1.5,
								2
							].map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								variant: prefs.font_scale === v ? "default" : "outline",
								size: "sm",
								"aria-pressed": prefs.font_scale === v,
								onClick: () => change({ font_scale: v }, `Text size ${v * 100} percent.`),
								children: [v * 100, "%"]
							}, v))
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "mb-2 text-base font-semibold",
						children: "Spacing between letters and lines"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroup, {
						value: prefs.spacing,
						onValueChange: (v) => change({ spacing: v }, `${v} spacing.`),
						className: "grid gap-3 sm:grid-cols-3",
						children: [
							{
								value: "normal",
								label: "Normal"
							},
							{
								value: "relaxed",
								label: "Relaxed"
							},
							{
								value: "wide",
								label: "Wide"
							}
						].map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							htmlFor: `spacing-${o.value}`,
							className: "flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-border px-4 py-3 font-semibold has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent has-data-[state=checked]:text-accent-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RadioGroupItem, {
								id: `spacing-${o.value}`,
								value: o.value
							}), o.label]
						}, o.value))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl bg-muted p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Contrast, {
								"aria-hidden": "true",
								className: "size-4"
							}), " Preview"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-lg",
							children: "Which part of the plant cell is responsible for photosynthesis? Option A: Mitochondria. Option B: Chloroplast."
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "assistive-heading",
				className: "rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "assistive-heading",
					className: "text-xl font-bold",
					children: "Screen readers and braille displays"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 list-disc space-y-2 pl-5 text-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Every page works with NVDA, JAWS, VoiceOver and TalkBack. Page titles take focus when a page opens, and changes are announced through live regions." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Questions, options and results are plain text, so a refreshable braille display shows them exactly as written." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "If your screen reader already speaks everything, turn off the built-in voice under Voice assistant so you do not hear things twice." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Every chart has a “show as a table” option with the same numbers." })
					]
				})]
			})
		]
	})] });
}
//#endregion
export { AccessibilitySettings as component };
