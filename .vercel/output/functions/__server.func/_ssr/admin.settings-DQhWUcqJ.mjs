import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { D as Plus, K as LoaderCircle, S as Save, l as Trash2 } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, t as Button, u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { t as Input } from "./label-CAwhmD-q.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { d as saveSystemSettings } from "./admin.functions-CCuwaSzE.mjs";
import { s as settingsQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { a as ToggleRow, i as TextField, n as Switch, r as TextAreaField } from "./form-field-DS06P0Sd.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.settings-DQhWUcqJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SettingsPage() {
	const { data } = useSuspenseQuery(settingsQuery);
	const queryClient = useQueryClient();
	const save = useServerFn(saveSystemSettings);
	const [s, setS] = (0, import_react.useState)(data);
	const [error, setError] = (0, import_react.useState)("");
	const mutation = useMutation({
		mutationFn: () => save({ data: s }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
			await queryClient.invalidateQueries({ queryKey: ["me"] });
			toast.success("Settings saved");
		},
		onError: (e) => toast.error(errorMessage(e, "The settings could not be saved."))
	});
	const submit = () => {
		if (s.languages.some((l) => l.code.trim().length < 2 || l.label.trim().length < 2)) return setError("Every language needs a code such as hi-IN and a name.");
		if (!s.languages.some((l) => l.enabled)) return setError("Keep at least one language enabled.");
		if (!(s.sessionTimeoutMinutes >= 5 && s.sessionTimeoutMinutes <= 480)) return setError("The session timeout must be between 5 and 480 minutes.");
		setError("");
		mutation.mutate();
	};
	const num = (v, fallback) => v === "" || Number.isNaN(Number(v)) ? fallback : Number(v);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			title: "Platform settings",
			description: "Defaults for new accounts, available languages and security settings.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "button",
				disabled: mutation.isPending,
				onClick: submit,
				children: [mutation.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
					"aria-hidden": "true",
					className: "animate-spin"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { "aria-hidden": "true" }), mutation.isPending ? "Saving…" : "Save settings"]
			})
		}),
		error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "mb-4 rounded-xl border-2 border-destructive p-4 font-semibold text-destructive",
			children: error
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "access-heading",
					className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "access-heading",
							className: "text-xl font-bold",
							children: "Accessibility defaults for new accounts"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-muted-foreground",
							children: "Each person can change these for themselves afterwards."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
									label: "Speaking speed",
									type: "number",
									min: .5,
									max: 2,
									step: .1,
									value: s.defaultSpeechRate,
									onChange: (e) => setS({
										...s,
										defaultSpeechRate: Math.min(2, Math.max(.5, num(e.target.value, 1)))
									}),
									hint: "0.5 is slow, 1 is normal, 2 is fast."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
									label: "Text size",
									type: "number",
									min: .85,
									max: 2,
									step: .05,
									value: s.defaultFontScale,
									onChange: (e) => setS({
										...s,
										defaultFontScale: Math.min(2, Math.max(.85, num(e.target.value, 1)))
									}),
									hint: "1 is normal, 2 is double size."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
									label: "Announce time every (minutes)",
									type: "number",
									min: 0,
									max: 60,
									value: s.defaultTimerAnnounceMinutes,
									onChange: (e) => setS({
										...s,
										defaultTimerAnnounceMinutes: Math.min(60, Math.max(0, Math.round(num(e.target.value, 10))))
									}),
									hint: "0 keeps only the 15, 5 and 1 minute warnings."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
							label: "High contrast by default",
							description: "New accounts start in the black, white and yellow theme.",
							checked: s.defaultHighContrast,
							onChange: (v) => setS({
								...s,
								defaultHighContrast: v
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "system-heading",
					className: "space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "system-heading",
							className: "text-xl font-bold",
							children: "System"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
							label: "Allow new registrations",
							description: "When off, only administrators can create accounts.",
							checked: s.registrationOpen,
							onChange: (v) => setS({
								...s,
								registrationOpen: v
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextField, {
							label: "Sign out after idle time (minutes)",
							type: "number",
							min: 5,
							max: 480,
							value: s.sessionTimeoutMinutes,
							onChange: (e) => setS({
								...s,
								sessionTimeoutMinutes: Math.round(num(e.target.value, 60))
							}),
							hint: "Never applies during an exam."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextAreaField, {
							label: "Message on the support page",
							rows: 2,
							maxLength: 300,
							value: s.supportMessage,
							onChange: (e) => setS({
								...s,
								supportMessage: e.target.value
							})
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "lang-heading",
					className: "rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "lang-heading",
							className: "text-xl font-bold",
							children: "Languages"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-muted-foreground",
							children: "Used for the voice, speech recognition and translating exam instructions. Whether a voice exists for a language depends on each person's device."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							children: s.languages.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "grid grid-cols-[8rem_minmax(0,1fr)_auto_auto] items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										"aria-label": `Language ${i + 1} code`,
										value: l.code,
										placeholder: "hi-IN",
										onChange: (e) => setS({
											...s,
											languages: s.languages.map((x, n) => n === i ? {
												...x,
												code: e.target.value
											} : x)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										"aria-label": `Language ${i + 1} name`,
										value: l.label,
										placeholder: "Hindi",
										onChange: (e) => setS({
											...s,
											languages: s.languages.map((x, n) => n === i ? {
												...x,
												label: e.target.value
											} : x)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
										"aria-label": `${l.label || "Language"} enabled`,
										checked: l.enabled,
										onCheckedChange: (v) => setS({
											...s,
											languages: s.languages.map((x, n) => n === i ? {
												...x,
												enabled: v
											} : x)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										size: "icon",
										"aria-label": `Remove ${l.label || "language"}`,
										disabled: s.languages.length <= 1,
										onClick: () => setS({
											...s,
											languages: s.languages.filter((_, n) => n !== i)
										}),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { "aria-hidden": "true" })
									})
								]
							}, i))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "outline",
							className: "mt-3",
							onClick: () => setS({
								...s,
								languages: [...s.languages, {
									code: "",
									label: "",
									enabled: true
								}]
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { "aria-hidden": "true" }), " Add language"]
						})
					]
				})
			]
		})
	] });
}
//#endregion
export { SettingsPage as component };
