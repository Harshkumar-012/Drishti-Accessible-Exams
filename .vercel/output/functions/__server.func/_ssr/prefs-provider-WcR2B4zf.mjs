import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/prefs-provider-WcR2B4zf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEFAULT_PREFS = {
	theme: "light",
	high_contrast: false,
	font_scale: 1,
	spacing: "normal",
	reduced_motion: false,
	voice_enabled: true,
	continuous_listening: true,
	auto_read: true,
	confirm_actions: true,
	speech_rate: 1,
	speech_pitch: 1,
	speech_volume: 1,
	voice_uri: "",
	timer_announce_minutes: 10
};
var QUESTION_TYPE_LABEL = {
	mcq: "Multiple choice",
	true_false: "True or false",
	fill_blank: "Fill in the blank",
	descriptive: "Descriptive"
};
var STORAGE_KEY = "drishti-prefs";
var LANG_KEY = "drishti-lang";
var PrefsContext = (0, import_react.createContext)(null);
function applyToDocument(p, language) {
	const root = document.documentElement;
	root.classList.toggle("dark", p.theme === "dark");
	root.classList.toggle("hc", p.high_contrast);
	root.classList.toggle("reduce-motion", p.reduced_motion);
	root.style.setProperty("--font-scale", String(p.font_scale));
	root.dataset["spacing"] = p.spacing;
	root.lang = language.split("-")[0] ?? "en";
}
function PrefsProvider({ children }) {
	const [prefs, setState] = (0, import_react.useState)(DEFAULT_PREFS);
	const [language, setLang] = (0, import_react.useState)("en-IN");
	(0, import_react.useEffect)(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) setState({
				...DEFAULT_PREFS,
				...JSON.parse(raw)
			});
			else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setState((p) => ({
				...p,
				reduced_motion: true
			}));
			const lang = localStorage.getItem(LANG_KEY);
			if (lang) setLang(lang);
		} catch {}
	}, []);
	(0, import_react.useEffect)(() => {
		applyToDocument(prefs, language);
	}, [prefs, language]);
	const setPrefs = (0, import_react.useCallback)((next) => {
		setState((prev) => {
			const merged = {
				...prev,
				...next
			};
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
			} catch {}
			return merged;
		});
	}, []);
	const setLanguage = (0, import_react.useCallback)((code) => {
		setLang(code);
		try {
			localStorage.setItem(LANG_KEY, code);
		} catch {}
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		prefs,
		language,
		setPrefs,
		setLanguage
	}), [
		prefs,
		language,
		setPrefs,
		setLanguage
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrefsContext.Provider, {
		value,
		children
	});
}
function usePrefs() {
	const ctx = (0, import_react.useContext)(PrefsContext);
	if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
	return ctx;
}
//#endregion
export { usePrefs as i, PrefsProvider as n, QUESTION_TYPE_LABEL as r, DEFAULT_PREFS as t };
