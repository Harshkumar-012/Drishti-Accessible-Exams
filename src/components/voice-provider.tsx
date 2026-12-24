import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { parseCommand, PORTAL_HELP, type VoiceCommand } from "@/lib/voice-commands";
import { usePrefs } from "./prefs-provider";

/** Returns true when the handler dealt with what was said. */
export type VoiceHandler = (command: VoiceCommand, heard: string) => boolean;

interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface VoiceValue {
  ttsSupported: boolean;
  sttSupported: boolean;
  speaking: boolean;
  listening: boolean;
  micError: string;
  lastHeard: string;
  status: string;
  voices: SpeechSynthesisVoice[];
  /** Speaks with the built-in voice; when it is off or missing, the text goes to screen readers instead. */
  speak: (text: string, opts?: { interrupt?: boolean; force?: boolean }) => Promise<void>;
  /** Screen-reader announcement only, no synthetic speech. */
  announce: (text: string, urgent?: boolean) => void;
  stopSpeaking: () => void;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  /** Runs typed or recognised text through the same command pipeline as the microphone. */
  runText: (text: string) => void;
  /** Keeps the microphone open between phrases, e.g. while dictating an answer. */
  setKeepListening: (keep: boolean) => void;
  pushHandler: (handler: VoiceHandler) => () => void;
}

const VoiceContext = createContext<VoiceValue | null>(null);

function chunkText(text: string): string[] {
  // Long utterances are cut off by some browsers, so speech is queued sentence by sentence.
  const sentences = text.replace(/\s+/g, " ").match(/[^.!?।]+[.!?।]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const s of sentences) {
    if ((current + s).length > 220 && current) {
      chunks.push(current.trim());
      current = s;
    } else current += s;
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

export function VoiceProvider({ children }: { children: ReactNode }) {
  const { prefs, language } = usePrefs();
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const langRef = useRef(language);
  langRef.current = language;

  const [ttsSupported, setTts] = useState(false);
  const [sttSupported, setStt] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState("");
  const [lastHeard, setLastHeard] = useState("");
  const [status, setStatus] = useState("");
  const [polite, setPolite] = useState("");
  const [assertive, setAssertive] = useState("");

  const handlers = useRef<VoiceHandler[]>([]);
  const recRef = useRef<Recognition | null>(null);
  const wantListening = useRef(false);
  const keepListening = useRef(false);
  const speakingRef = useRef(false);
  const quietUntil = useRef(0);
  const speakToken = useRef(0);
  const blockedText = useRef<string | null>(null);

  const announce = useCallback((text: string, urgent = false) => {
    const set = urgent ? setAssertive : setPolite;
    set("");
    window.setTimeout(() => set(text), 40);
  }, []);

  useEffect(() => {
    setTts(typeof window !== "undefined" && "speechSynthesis" in window);
    setStt(recognitionCtor() !== null);
    if (!("speechSynthesis" in window)) return;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, []);

  const stopSpeaking = useCallback(() => {
    speakToken.current++;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    speakingRef.current = false;
    setSpeaking(false);
  }, []);

  const speak = useCallback(
    (text: string, opts?: { interrupt?: boolean; force?: boolean }): Promise<void> => {
      const p = prefsRef.current;
      const clean = text.replace(/_{3,}/g, " blank ").trim();
      if (!clean) return Promise.resolve();
      setStatus(clean);
      if ((!p.voice_enabled && !opts?.force) || !("speechSynthesis" in window)) {
        announce(clean);
        return Promise.resolve();
      }
      const synth = window.speechSynthesis;
      if (opts?.interrupt !== false) synth.cancel();
      const token = ++speakToken.current;
      const all = synth.getVoices();
      const lang = langRef.current;
      const voice = all.find((v) => v.voiceURI === p.voice_uri) ?? all.find((v) => v.lang === lang) ?? all.find((v) => v.lang.startsWith(lang.split("-")[0] ?? "en")) ?? null;
      const chunks = chunkText(clean);
      speakingRef.current = true;
      setSpeaking(true);
      return new Promise<void>((resolve) => {
        let remaining = chunks.length;
        const finish = () => {
          if (token !== speakToken.current) return resolve();
          speakingRef.current = false;
          quietUntil.current = Date.now() + 500;
          setSpeaking(false);
          resolve();
        };
        for (const chunk of chunks) {
          const u = new SpeechSynthesisUtterance(chunk);
          u.rate = p.speech_rate;
          u.pitch = p.speech_pitch;
          u.volume = p.speech_volume;
          u.lang = voice?.lang ?? lang;
          if (voice) u.voice = voice;
          u.onend = () => {
            if (--remaining <= 0) finish();
          };
          u.onerror = (e) => {
            // Browsers refuse speech before the first key press or click; it is replayed then.
            if (e.error === "not-allowed") {
              blockedText.current = clean;
              announce(clean);
            }
            remaining = 0;
            finish();
          };
          synth.speak(u);
        }
      });
    },
    [announce],
  );

  useEffect(() => {
    const replay = () => {
      const text = blockedText.current;
      if (text) {
        blockedText.current = null;
        void speak(text);
      }
    };
    window.addEventListener("keydown", replay);
    window.addEventListener("pointerdown", replay);
    return () => {
      window.removeEventListener("keydown", replay);
      window.removeEventListener("pointerdown", replay);
    };
  }, [speak]);

  const stopListening = useCallback(() => {
    const was = wantListening.current;
    wantListening.current = false;
    recRef.current?.abort();
    setListening(false);
    if (was) void speak("Microphone off.", { interrupt: false });
  }, [speak]);

  const dispatch = useCallback(
    (heard: string) => {
      const text = heard.trim();
      if (!text) return;
      setLastHeard(text);
      const command = parseCommand(text);
      if (command.type === "stop_speaking") {
        stopSpeaking();
        return;
      }
      for (let i = handlers.current.length - 1; i >= 0; i--) {
        if (handlers.current[i]?.(command, text)) return;
      }
      if (command.type === "stop_listening") stopListening();
      else if (command.type === "help") void speak(PORTAL_HELP);
      else void speak(`I heard: ${text}. I did not recognise that as a command. Say help to hear what you can say.`);
    },
    [speak, stopSpeaking, stopListening],
  );

  const startListening = useCallback(() => {
    const Ctor = recognitionCtor();
    if (!Ctor) {
      const msg = "Voice commands are not supported in this browser. Use the keyboard shortcuts or type a command instead. Voice input works in Chrome and Edge.";
      setMicError(msg);
      void speak(msg);
      return;
    }
    if (wantListening.current) return;
    setMicError("");
    wantListening.current = true;
    const rec = new Ctor();
    recRef.current = rec;
    rec.lang = langRef.current;
    rec.continuous = true;
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        const transcript = result?.[0]?.transcript ?? "";
        if (!result?.isFinal || !transcript.trim()) continue;
        // While the portal itself is talking, only "stop speaking" is accepted, so it never obeys its own voice.
        if (speakingRef.current || Date.now() < quietUntil.current) {
          if (parseCommand(transcript).type === "stop_speaking") stopSpeaking();
          continue;
        }
        dispatch(transcript);
        if (!prefsRef.current.continuous_listening && !keepListening.current) {
          wantListening.current = false;
          rec.stop();
        }
      }
    };
    rec.onerror = (e) => {
      if (e.error === "no-speech" || e.error === "aborted") return;
      wantListening.current = false;
      const msg =
        e.error === "not-allowed" || e.error === "service-not-allowed"
          ? "Microphone access was blocked. Allow the microphone in your browser settings, or use the keyboard shortcuts and typed commands."
          : e.error === "audio-capture"
            ? "No microphone was found. Connect a microphone, or use the keyboard shortcuts and typed commands."
            : e.error === "network"
              ? "Speech recognition needs an internet connection and could not connect. Use the keyboard shortcuts or type a command."
              : "Speech recognition stopped because of an error. Press Alt and V to try again, or type a command.";
      setMicError(msg);
      void speak(msg);
    };
    rec.onend = () => {
      if (wantListening.current && recRef.current === rec) {
        try {
          rec.start();
          return;
        } catch {
          wantListening.current = false;
        }
      }
      setListening(false);
    };
    try {
      rec.start();
      void speak(prefsRef.current.continuous_listening ? "Microphone on. I am listening." : "Listening for one command.", { interrupt: true });
    } catch {
      wantListening.current = false;
      setMicError("The microphone could not be started. Please try again.");
    }
  }, [dispatch, speak, stopSpeaking]);

  const toggleListening = useCallback(() => {
    if (wantListening.current) stopListening();
    else startListening();
  }, [startListening, stopListening]);

  const setKeepListening = useCallback((keep: boolean) => {
    keepListening.current = keep;
  }, []);

  const pushHandler = useCallback((handler: VoiceHandler) => {
    handlers.current.push(handler);
    return () => {
      handlers.current = handlers.current.filter((h) => h !== handler);
    };
  }, []);

  // Global keys: Alt+V microphone, Escape stops speech.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && speakingRef.current) stopSpeaking();
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyV") {
        e.preventDefault();
        toggleListening();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stopSpeaking, toggleListening]);

  useEffect(
    () => () => {
      wantListening.current = false;
      recRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [],
  );

  const value = useMemo<VoiceValue>(
    () => ({ ttsSupported, sttSupported, speaking, listening, micError, lastHeard, status, voices, speak, announce, stopSpeaking, startListening, stopListening, toggleListening, runText: dispatch, setKeepListening, pushHandler }),
    [ttsSupported, sttSupported, speaking, listening, micError, lastHeard, status, voices, speak, announce, stopSpeaking, startListening, stopListening, toggleListening, dispatch, setKeepListening, pushHandler],
  );

  return (
    <VoiceContext.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {polite}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {assertive}
      </div>
    </VoiceContext.Provider>
  );
}

export function useVoice(): VoiceValue {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error("useVoice must be used inside VoiceProvider");
  return ctx;
}

/** Registers a command handler for as long as the calling component is mounted. */
export function useVoiceHandler(handler: VoiceHandler) {
  const { pushHandler } = useVoice();
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => pushHandler((c, h) => ref.current(c, h)), [pushHandler]);
}

/** Speaks a page summary once when the page opens, if the person wants pages read automatically. */
export function usePageSummary(summary: string | null) {
  const { speak } = useVoice();
  const { prefs } = usePrefs();
  const spoken = useRef(false);
  const latest = useRef(summary);
  latest.current = summary;
  useEffect(() => {
    if (!summary || spoken.current || !prefs.auto_read) return;
    spoken.current = true;
    void speak(summary);
  }, [summary, prefs.auto_read, speak]);
  useVoiceHandler((command) => {
    if (command.type !== "read_page" || !latest.current) return false;
    void speak(latest.current);
    return true;
  });
}
