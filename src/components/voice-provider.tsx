import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Prefs } from "@/lib/types";
import { parseCommand, PORTAL_HELP, PORTAL_HELP_HI, type VoiceCommand } from "@/lib/voice-commands";
import { createDuplicateGuard, RecognitionEngine, type MicState, type RecognitionLike } from "@/lib/voice-engine";
import { usePrefs } from "./prefs-provider";

/** Returns true when the handler dealt with what was said. */
export type VoiceHandler = (command: VoiceCommand, heard: string) => boolean;

type RecognitionCtor = new () => RecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

interface Persist {
  prefs?: (next: Partial<Prefs>) => void;
  language?: (code: string) => void;
}

interface CaptureOptions {
  /** The words are never shown or spoken back. */
  secret?: boolean;
  /** Recognition language while capturing, for example English for an email address. */
  lang?: string;
  onCancel?: () => void;
}

interface Capture {
  handler: (heard: string) => void;
  secret: boolean;
  onCancel: (() => void) | null;
}

interface VoiceValue {
  ttsSupported: boolean;
  sttSupported: boolean;
  speaking: boolean;
  /** True while voice mode is on, including while it reconnects or is paused. */
  listening: boolean;
  micState: MicState;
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
  restartListening: () => void;
  /** Runs typed or recognised text through the same command pipeline as the microphone. */
  runText: (text: string) => void;
  /** Keeps the microphone open between phrases, e.g. during an exam. */
  setKeepListening: (keep: boolean) => void;
  pushHandler: (handler: VoiceHandler) => () => void;
  /** Picks the English or Hindi wording for the current voice language. */
  pick: (english: string, hindi: string) => string;
  /** The next phrase heard goes to the handler as plain words instead of being read as a command. */
  captureNext: (handler: (heard: string) => void, options?: CaptureOptions) => () => void;
  changeRate: (delta: number) => void;
  changeLanguage: (language: "hi" | "en") => void;
  /** Lets the signed-in area store speed and language changes on the account. */
  setPersist: (persist: Persist) => () => void;
}

const VoiceContext = createContext<VoiceValue | null>(null);

const MIC_MESSAGES: Record<"denied" | "no-microphone" | "failed" | "unsupported", [string, string]> = {
  denied: [
    "Microphone access is blocked. Allow the microphone for this site in your browser, then press the restart voice recognition button. Keyboard shortcuts and typed commands still work.",
    "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में इस साइट के लिए माइक्रोफ़ोन की अनुमति दें, फिर वॉइस रिकग्निशन दोबारा शुरू करने का बटन दबाएं। कीबोर्ड शॉर्टकट और लिखे हुए आदेश काम करते रहेंगे।",
  ],
  "no-microphone": [
    "No microphone was found, or it was disconnected. Connect a microphone, then press the restart voice recognition button. Keyboard shortcuts and typed commands still work.",
    "कोई माइक्रोफ़ोन नहीं मिला, या वह हट गया है। माइक्रोफ़ोन जोड़ें, फिर वॉइस रिकग्निशन दोबारा शुरू करने का बटन दबाएं।",
  ],
  failed: [
    "Voice recognition could not reconnect after several tries, so it has stopped. Check your internet connection, then press Alt and V, or the restart voice recognition button. Your answers are still saved.",
    "कई कोशिशों के बाद भी वॉइस रिकग्निशन नहीं जुड़ सका, इसलिए इसे रोक दिया गया है। इंटरनेट जांचें, फिर ऑल्ट और वी दबाएं। आपके उत्तर सुरक्षित हैं।",
  ],
  unsupported: [
    "Voice commands are not available in this browser. Use the keyboard shortcuts or type a command instead. Voice input works in Chrome and Edge.",
    "इस ब्राउज़र में वॉइस कमांड उपलब्ध नहीं हैं। कीबोर्ड शॉर्टकट या लिखे हुए आदेश इस्तेमाल करें। वॉइस इनपुट क्रोम और एज में चलता है।",
  ],
};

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

const plainWords = (text: string): string => text.toLowerCase().replace(/[.,!?:;।“”"']/g, " ").replace(/\s+/g, " ").trim();

export function VoiceProvider({ children }: { children: ReactNode }) {
  const { prefs, language, setPrefs, setLanguage } = usePrefs();
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const langRef = useRef(language);
  langRef.current = language;

  const [ttsSupported, setTts] = useState(false);
  const [sttSupported, setStt] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speaking, setSpeaking] = useState(false);
  const [micState, setMicState] = useState<MicState>("off");
  const [micError, setMicError] = useState("");
  const [lastHeard, setLastHeard] = useState("");
  const [status, setStatus] = useState("");
  const [polite, setPolite] = useState("");
  const [assertive, setAssertive] = useState("");

  const handlers = useRef<VoiceHandler[]>([]);
  const keepListening = useRef(false);
  const speakingRef = useRef(false);
  const quietUntil = useRef(0);
  const speakToken = useRef(0);
  const blockedText = useRef<string | null>(null);
  const lastSpoken = useRef({ text: "", at: 0 });
  const statusRef = useRef("");
  const capture = useRef<Capture | null>(null);
  const langOverride = useRef<string | null>(null);
  const persist = useRef<Persist | null>(null);
  const preflight = useRef(false);
  const announceStart = useRef(false);
  const announceStop = useRef(false);
  const duplicate = useRef(createDuplicateGuard());
  const onStateRef = useRef<(state: MicState, previous: MicState) => void>(() => undefined);
  const onTranscriptRef = useRef<(text: string) => void>(() => undefined);

  const engineRef = useRef<RecognitionEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new RecognitionEngine({
      create: () => {
        const Ctor = recognitionCtor();
        return Ctor ? new Ctor() : null;
      },
      getLang: () => langOverride.current ?? langRef.current,
      onState: (state, previous) => onStateRef.current(state, previous),
      onTranscript: (text) => onTranscriptRef.current(text),
    });
  }
  const engine = engineRef.current;

  const pick = useCallback((english: string, hindi: string) => (langRef.current.startsWith("hi") ? hindi : english), []);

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
      statusRef.current = clean;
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
      const base = lang.split("-")[0] ?? "en";
      const chosen = all.find((v) => v.voiceURI === p.voice_uri);
      const voice = (chosen?.lang.startsWith(base) ? chosen : undefined) ?? all.find((v) => v.lang === lang) ?? all.find((v) => v.lang.startsWith(base)) ?? null;
      const chunks = chunkText(clean);
      speakingRef.current = true;
      lastSpoken.current = { text: plainWords(clean), at: Number.POSITIVE_INFINITY };
      setSpeaking(true);
      return new Promise<void>((resolve) => {
        let remaining = chunks.length;
        const finish = () => {
          if (token !== speakToken.current) return resolve();
          speakingRef.current = false;
          quietUntil.current = Date.now() + 500;
          lastSpoken.current = { text: lastSpoken.current.text, at: Date.now() };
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

  // ---- microphone status ------------------------------------------------------------------
  onStateRef.current = (state, previous) => {
    setMicState(state);
    if (state === "listening") {
      setMicError("");
      if (previous === "reconnecting" || previous === "paused") void speak(pick("Microphone reconnected. I am listening.", "माइक्रोफ़ोन फिर से जुड़ गया है। मैं सुन रही हूं।"), { interrupt: false });
      else if (announceStart.current) {
        announceStart.current = false;
        const stays = prefsRef.current.continuous_listening || keepListening.current;
        void speak(stays ? pick("Microphone on. I am listening. Say help to hear the commands.", "माइक्रोफ़ोन चालू है। मैं सुन रही हूं। आदेश सुनने के लिए मदद बोलें।") : pick("Listening for one command.", "एक आदेश सुन रही हूं।"));
      }
    } else if (state === "reconnecting") {
      void speak(pick("Voice recognition disconnected. Reconnecting.", "वॉइस रिकग्निशन का संपर्क टूट गया। दोबारा जोड़ रही हूं।"), { interrupt: false });
    } else if (state === "paused") {
      announce(pick("Voice recognition is paused while this tab is in the background.", "यह टैब पीछे है, इसलिए वॉइस रिकग्निशन रुका हुआ है।"));
    } else if (state === "denied" || state === "no-microphone" || state === "failed" || state === "unsupported") {
      const message = pick(...MIC_MESSAGES[state]);
      setMicError(message);
      void speak(message);
    } else if (state === "off" && announceStop.current) {
      announceStop.current = false;
      void speak(pick("Microphone off.", "माइक्रोफ़ोन बंद।"), { interrupt: false });
    }
  };

  const startListening = useCallback(() => {
    if (engine.wanted || preflight.current) return;
    if (!recognitionCtor()) {
      onStateRef.current("unsupported", "off");
      return;
    }
    setMicError("");
    announceStart.current = true;
    const begin = () => {
      preflight.current = false;
      engine.start();
    };
    const media = navigator.mediaDevices as MediaDevices | undefined;
    if (!media?.getUserMedia) {
      begin();
      return;
    }
    // Asks for the microphone once so a refusal or a missing device is reported clearly.
    // The stream is closed straight away: nothing is recorded or kept.
    preflight.current = true;
    setMicState("starting");
    media.getUserMedia({ audio: true }).then(
      (stream) => {
        stream.getTracks().forEach((t) => t.stop());
        begin();
      },
      (err: unknown) => {
        preflight.current = false;
        const name = err instanceof DOMException ? err.name : "";
        if (name === "NotAllowedError" || name === "SecurityError") engine.fail("denied");
        else if (name === "NotFoundError" || name === "OverconstrainedError" || name === "NotReadableError") engine.fail("no-microphone");
        else begin();
      },
    );
  }, [engine]);

  const stopListening = useCallback(() => {
    if (!engine.wanted) {
      engine.stop();
      return;
    }
    announceStop.current = true;
    engine.stop();
  }, [engine]);

  const toggleListening = useCallback(() => {
    if (engine.wanted || preflight.current) stopListening();
    else startListening();
  }, [engine, startListening, stopListening]);

  const restartListening = useCallback(() => {
    announceStop.current = false;
    engine.stop();
    startListening();
  }, [engine, startListening]);

  const clearCapture = useCallback(() => {
    capture.current = null;
    if (langOverride.current) {
      langOverride.current = null;
      engine.refreshLanguage();
    }
  }, [engine]);

  const captureNext = useCallback(
    (handler: (heard: string) => void, options?: CaptureOptions) => {
      capture.current = { handler, secret: options?.secret ?? false, onCancel: options?.onCancel ?? null };
      if (options?.lang && options.lang !== langRef.current) {
        langOverride.current = options.lang;
        engine.refreshLanguage();
      }
      return clearCapture;
    },
    [engine, clearCapture],
  );

  const changeRate = useCallback(
    (delta: number) => {
      const next = Math.min(2, Math.max(0.5, Math.round((prefsRef.current.speech_rate + delta) * 10) / 10));
      prefsRef.current = { ...prefsRef.current, speech_rate: next };
      (persist.current?.prefs ?? setPrefs)({ speech_rate: next });
      void speak(pick(`Speech speed ${next}.`, `बोलने की गति ${next}।`));
    },
    [pick, setPrefs, speak],
  );

  const changeLanguage = useCallback(
    (target: "hi" | "en") => {
      const code = target === "hi" ? "hi-IN" : "en-IN";
      langRef.current = code;
      setLanguage(code);
      persist.current?.language?.(code);
      void speak(target === "hi" ? "अब मैं हिंदी में बोलूंगी और हिंदी आदेश सुनूंगी।" : "I will now speak in English and listen for English commands.");
    },
    [setLanguage, speak],
  );

  // A changed language reopens the recogniser so it listens in that language.
  useEffect(() => {
    engine.refreshLanguage();
  }, [engine, language]);

  const dispatch = useCallback(
    (heard: string) => {
      const text = heard.trim();
      if (!text) return;
      const pending = capture.current;
      if (pending) {
        const kind = parseCommand(text).type;
        clearCapture();
        if (kind === "cancel" || kind === "stop_listening") {
          setLastHeard(text);
          pending.onCancel?.();
        } else {
          setLastHeard(pending.secret ? "(hidden)" : text);
          pending.handler(text);
        }
        return;
      }
      setLastHeard(text);
      const command = parseCommand(text);
      if (command.type === "stop_speaking") {
        stopSpeaking();
        return;
      }
      for (let i = handlers.current.length - 1; i >= 0; i--) {
        if (handlers.current[i]?.(command, text)) return;
      }
      switch (command.type) {
        case "stop_listening":
          stopListening();
          break;
        case "help":
          void speak(pick(PORTAL_HELP, PORTAL_HELP_HI));
          break;
        case "faster":
          changeRate(0.2);
          break;
        case "slower":
          changeRate(-0.2);
          break;
        case "language":
          changeLanguage(command.language);
          break;
        case "read":
          void speak(statusRef.current || pick("There is nothing to repeat yet.", "दोहराने के लिए अभी कुछ नहीं है।"));
          break;
        default:
          void speak(pick(`I heard: ${text}. I did not recognise that as a command. Please say it again, or say help.`, `मैंने सुना: ${text}। मैं यह आदेश नहीं समझी। कृपया दोबारा बोलें, या मदद बोलें।`));
      }
    },
    [changeLanguage, changeRate, clearCapture, pick, speak, stopListening, stopSpeaking],
  );

  onTranscriptRef.current = (transcript) => {
    // While the portal itself is talking, only "stop speaking" is accepted, so it never obeys its own voice.
    if (speakingRef.current || Date.now() < quietUntil.current) {
      if (parseCommand(transcript).type === "stop_speaking") stopSpeaking();
      return;
    }
    // A long phrase that matches what was just spoken is the speaker being picked up by the microphone.
    const words = plainWords(transcript);
    if (words.split(" ").length >= 6 && Date.now() - lastSpoken.current.at < 2500 && lastSpoken.current.text.includes(words)) return;
    if (duplicate.current(transcript)) return;
    dispatch(transcript);
    if (!prefsRef.current.continuous_listening && !keepListening.current && !capture.current) engine.stop();
  };

  const setKeepListening = useCallback((keep: boolean) => {
    keepListening.current = keep;
  }, []);

  const pushHandler = useCallback((handler: VoiceHandler) => {
    handlers.current.push(handler);
    return () => {
      handlers.current = handlers.current.filter((h) => h !== handler);
    };
  }, []);

  const setPersist = useCallback((next: Persist) => {
    persist.current = next;
    return () => {
      if (persist.current === next) persist.current = null;
    };
  }, []);

  // Permission withdrawn, microphone unplugged, tab hidden.
  useEffect(() => {
    let permission: PermissionStatus | null = null;
    let cancelled = false;
    const onPermission = () => {
      if (permission?.state === "denied" && engine.wanted) engine.fail("denied");
    };
    try {
      void navigator.permissions
        .query({ name: "microphone" as PermissionName })
        .then((p) => {
          if (cancelled) return;
          permission = p;
          p.addEventListener("change", onPermission);
        })
        .catch(() => undefined);
    } catch {
      /* this browser cannot report microphone permission */
    }
    const media = navigator.mediaDevices as MediaDevices | undefined;
    const onDevices = () => {
      if (!engine.wanted || !media) return;
      media
        .enumerateDevices()
        .then((list) => {
          if (!list.some((d) => d.kind === "audioinput")) engine.fail("no-microphone");
        })
        .catch(() => undefined);
    };
    media?.addEventListener("devicechange", onDevices);
    const onVisibility = () => engine.setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      permission?.removeEventListener("change", onPermission);
      media?.removeEventListener("devicechange", onDevices);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [engine]);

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
      engine.stop();
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [engine],
  );

  const listening = micState === "listening" || micState === "starting" || micState === "reconnecting" || micState === "paused";

  const value = useMemo<VoiceValue>(
    () => ({
      ttsSupported, sttSupported, speaking, listening, micState, micError, lastHeard, status, voices, speak, announce, stopSpeaking, startListening, stopListening, toggleListening,
      restartListening, runText: dispatch, setKeepListening, pushHandler, pick, captureNext, changeRate, changeLanguage, setPersist,
    }),
    [
      ttsSupported, sttSupported, speaking, listening, micState, micError, lastHeard, status, voices, speak, announce, stopSpeaking, startListening, stopListening, toggleListening,
      restartListening, dispatch, setKeepListening, pushHandler, pick, captureNext, changeRate, changeLanguage, setPersist,
    ],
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
