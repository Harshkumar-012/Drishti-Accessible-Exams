import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_PREFS, type Prefs } from "@/lib/types";

const STORAGE_KEY = "स्वरlekh-prefs";
const LANG_KEY = "स्वरlekh-lang";

interface PrefsValue {
  prefs: Prefs;
  language: string;
  /** Applies new preferences on this device at once. Saving to the account is the caller's job. */
  setPrefs: (next: Partial<Prefs>) => void;
  setLanguage: (code: string) => void;
}

const PrefsContext = createContext<PrefsValue | null>(null);

function applyToDocument(p: Prefs, language: string) {
  const root = document.documentElement;
  root.classList.toggle("dark", p.theme === "dark");
  root.classList.toggle("hc", p.high_contrast);
  root.classList.toggle("reduce-motion", p.reduced_motion);
  root.style.setProperty("--font-scale", String(p.font_scale));
  root.dataset["spacing"] = p.spacing;
  root.lang = language.split("-")[0] ?? "en";
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setState] = useState<Prefs>(DEFAULT_PREFS);
  const [language, setLang] = useState("en-IN");

  // Stored preferences are read after hydration so the server and first client render match.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState({ ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) });
      else if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setState((p) => ({ ...p, reduced_motion: true }));
      const lang = localStorage.getItem(LANG_KEY);
      if (lang) setLang(lang);
    } catch {
      /* storage blocked: defaults apply */
    }
  }, []);

  useEffect(() => {
    applyToDocument(prefs, language);
  }, [prefs, language]);

  const setPrefs = useCallback((next: Partial<Prefs>) => {
    setState((prev) => {
      const merged = { ...prev, ...next };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
      } catch {
        /* ignore */
      }
      return merged;
    });
  }, []);

  const setLanguage = useCallback((code: string) => {
    setLang(code);
    try {
      localStorage.setItem(LANG_KEY, code);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ prefs, language, setPrefs, setLanguage }), [prefs, language, setPrefs, setLanguage]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs(): PrefsValue {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}
