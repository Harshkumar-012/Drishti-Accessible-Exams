import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { Prefs } from "@/lib/types";

import {
  parseCommand,
  PORTAL_HELP,
  PORTAL_HELP_HI,
  type VoiceCommand,
} from "@/lib/voice-commands";

import {
  createDuplicateGuard,
  RecognitionEngine,
  type MicState,
  type RecognitionLike,
} from "@/lib/voice-engine";

import { usePrefs } from "./prefs-provider";
import { useQuery } from "@tanstack/react-query";

import {
  useRouterState,
  useNavigate,
} from "@tanstack/react-router";

import { meQuery } from "@/hooks/use-me";

// ==========================================
// TYPES
// ==========================================

export type VoiceHandler = (
  command: VoiceCommand,
  heard: string,
) => boolean;

type RecognitionCtor = new () => RecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;

  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };

  return (
    w.SpeechRecognition ??
    w.webkitSpeechRecognition ??
    null
  );
}

interface Persist {
  prefs?: (next: Partial<Prefs>) => void;
  language?: (code: string) => void;
}

interface CaptureOptions {
  secret?: boolean;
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
  listening: boolean;
  micState: MicState;
  micError: string;
  lastHeard: string;
  status: string;
  voices: SpeechSynthesisVoice[];

  speak: (
    text: string,
    opts?: {
      interrupt?: boolean;
      force?: boolean;
    },
  ) => Promise<void>;

  announce: (
    text: string,
    urgent?: boolean,
  ) => void;

  stopSpeaking: () => void;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
  restartListening: () => void;
  runText: (text: string) => void;

  setKeepListening: (keep: boolean) => void;

  pushHandler: (
    handler: VoiceHandler,
  ) => () => void;

  pick: (
    english: string,
    hindi: string,
  ) => string;

  captureNext: (
    handler: (heard: string) => void,
    options?: CaptureOptions,
  ) => () => void;

  changeRate: (delta: number) => void;

  changeLanguage: (
    language: "hi" | "en",
  ) => void;

  setPersist: (
    persist: Persist,
  ) => () => void;
}

const VoiceContext =
  createContext<VoiceValue | null>(null);

// ==========================================
// MICROPHONE ERROR MESSAGES
// ==========================================

const MIC_MESSAGES: Record<
  "denied" | "no-microphone" | "failed" | "unsupported",
  [string, string]
> = {
  denied: [
    "Microphone access is blocked. Allow the microphone for this site in your browser, then press the restart voice recognition button.",
    "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में इस साइट के लिए माइक्रोफ़ोन की अनुमति दें।",
  ],

  "no-microphone": [
    "No microphone was found. Connect a microphone, then restart voice recognition.",
    "कोई माइक्रोफ़ोन नहीं मिला। माइक्रोफ़ोन जोड़कर वॉइस रिकग्निशन दोबारा शुरू करें।",
  ],

  failed: [
    "Voice recognition could not reconnect. Check your internet connection and restart voice recognition.",
    "वॉइस रिकग्निशन दोबारा नहीं जुड़ सका। इंटरनेट जांचें।",
  ],

  unsupported: [
    "Voice commands are not available in this browser. Use Chrome or Edge.",
    "इस ब्राउज़र में वॉइस कमांड उपलब्ध नहीं हैं। क्रोम या एज इस्तेमाल करें।",
  ],
};

// ==========================================
// SPEECH HELPERS
// ==========================================

function chunkText(text: string): string[] {
  const sentences =
    text
      .replace(/\s+/g, " ")
      .match(/[^.!?।]+[.!?।]*\s*/g) ?? [text];

  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (
      (current + sentence).length > 220 &&
      current
    ) {
      chunks.push(current.trim());
      current = sentence;
    } else {
      current += sentence;
    }
  }

  if (current.trim()) {
    chunks.push(current.trim());
  }

  return chunks;
}

const plainWords = (text: string): string =>
  text
    .toLowerCase()
    .replace(/[.,!?:;।“”"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// ==========================================
// VOICE PROVIDER
// ==========================================

export function VoiceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const navigate = useNavigate();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const { data: me } = useQuery({
    ...meQuery,
    enabled: false,
  });

  const publicPages = [
    "/",
    "/auth",
    "/register",
    "/forgot-password",
    "/reset-password",
  ];

  const isPublicPage =
    publicPages.includes(pathname);

  const voiceAllowed =
    isPublicPage ||
    (me?.role === "student" && !me?.suspended);

  const voiceAllowedRef = useRef(voiceAllowed);
  voiceAllowedRef.current = voiceAllowed;

  const {
    prefs,
    language,
    setPrefs,
    setLanguage,
  } = usePrefs();

  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const langRef = useRef(language);
  langRef.current = language;

  // ========================================
  // STATE
  // ========================================

  const [ttsSupported, setTts] = useState(false);
  const [sttSupported, setStt] = useState(false);

  const [voices, setVoices] = useState<
    SpeechSynthesisVoice[]
  >([]);

  const [speaking, setSpeaking] = useState(false);

  const [micState, setMicState] =
    useState<MicState>("off");

  const [micError, setMicError] = useState("");
  const [lastHeard, setLastHeard] = useState("");
  const [status, setStatus] = useState("");

  const [polite, setPolite] = useState("");
  const [assertive, setAssertive] = useState("");

  // ========================================
  // REFS
  // ========================================

  const handlers = useRef<VoiceHandler[]>([]);
  const keepListening = useRef(false);
  const speakingRef = useRef(false);
  const quietUntil = useRef(0);
  const speakToken = useRef(0);
  const blockedText = useRef<string | null>(null);

  const lastSpoken = useRef({
    text: "",
    at: 0,
  });

  const statusRef = useRef("");
  const capture = useRef<Capture | null>(null);
  const langOverride = useRef<string | null>(null);
  const persist = useRef<Persist | null>(null);
  const preflight = useRef(false);
  const announceStart = useRef(false);
  const announceStop = useRef(false);
  const duplicate = useRef(createDuplicateGuard());

  const onStateRef = useRef<
    (state: MicState, previous: MicState) => void
  >(() => undefined);

  const onTranscriptRef = useRef<
    (text: string) => void
  >(() => undefined);

  // ========================================
  // RECOGNITION ENGINE
  // ========================================

  const engineRef =
    useRef<RecognitionEngine | null>(null);

  if (!engineRef.current) {
    engineRef.current = new RecognitionEngine({
      create: () => {
        const Ctor = recognitionCtor();

        return Ctor ? new Ctor() : null;
      },

      getLang: () =>
        langOverride.current ?? langRef.current,

      onState: (state, previous) =>
        onStateRef.current(state, previous),

      onTranscript: (text) =>
        onTranscriptRef.current(text),
    });
  }

  const engine = engineRef.current;

  // ========================================
  // LANGUAGE SELECTION
  // ========================================

  const pick = useCallback(
    (english: string, hindi: string) =>
      langRef.current.startsWith("hi")
        ? hindi
        : english,
    [],
  );

  const announce = useCallback(
    (text: string, urgent = false) => {
      const set = urgent ? setAssertive : setPolite;

      set("");

      window.setTimeout(() => set(text), 40);
    },
    [],
  );

  // ========================================
  // BROWSER SUPPORT
  // ========================================

  useEffect(() => {
    setTts("speechSynthesis" in window);
    setStt(recognitionCtor() !== null);

    if (!("speechSynthesis" in window)) return;

    const load = () =>
      setVoices(
        window.speechSynthesis.getVoices(),
      );

    load();

    window.speechSynthesis.addEventListener(
      "voiceschanged",
      load,
    );

    return () =>
      window.speechSynthesis.removeEventListener(
        "voiceschanged",
        load,
      );
  }, []);

  // ========================================
  // STOP SPEAKING
  // ========================================

  const stopSpeaking = useCallback(() => {
    speakToken.current++;

    if (
      typeof window !== "undefined" &&
      "speechSynthesis" in window
    ) {
      window.speechSynthesis.cancel();
    }

    speakingRef.current = false;
    quietUntil.current = Date.now() + 500;

    setSpeaking(false);
  }, []);

  // ========================================
  // TEXT TO SPEECH
  // ========================================

  const speak = useCallback(
    (
      text: string,
      opts?: {
        interrupt?: boolean;
        force?: boolean;
      },
    ): Promise<void> => {
      if (!voiceAllowedRef.current) {
        return Promise.resolve();
      }

      const p = prefsRef.current;

      const clean = text
        .replace(/_{3,}/g, " blank ")
        .trim();

      if (!clean) return Promise.resolve();

      statusRef.current = clean;
      setStatus(clean);

      if (
        (!p.voice_enabled && !opts?.force) ||
        !("speechSynthesis" in window)
      ) {
        announce(clean);
        return Promise.resolve();
      }

      const synth = window.speechSynthesis;

      if (opts?.interrupt !== false) {
        synth.cancel();
      }

      const token = ++speakToken.current;

      const all = synth.getVoices();
      const lang = langRef.current;
      const base = lang.split("-")[0] ?? "en";

      const chosen = all.find(
        (v) => v.voiceURI === p.voice_uri,
      );

      const voice =
        (chosen?.lang.startsWith(base)
          ? chosen
          : undefined) ??
        all.find((v) => v.lang === lang) ??
        all.find((v) =>
          v.lang.startsWith(base),
        ) ??
        null;

      const chunks = chunkText(clean);

      speakingRef.current = true;

      lastSpoken.current = {
        text: plainWords(clean),
        at: Number.POSITIVE_INFINITY,
      };

      setSpeaking(true);

      return new Promise<void>((resolve) => {
        let remaining = chunks.length;
        let finished = false;

        const finish = () => {
          if (finished) return;

          finished = true;

          if (token !== speakToken.current) {
            resolve();
            return;
          }

          speakingRef.current = false;
          quietUntil.current = Date.now() + 500;

          lastSpoken.current = {
            text: lastSpoken.current.text,
            at: Date.now(),
          };

          setSpeaking(false);
          resolve();
        };

        for (const chunk of chunks) {
          const u =
            new SpeechSynthesisUtterance(chunk);

          u.rate = p.speech_rate;
          u.pitch = p.speech_pitch;
          u.volume = p.speech_volume;
          u.lang = voice?.lang ?? lang;

          if (voice) u.voice = voice;

          u.onend = () => {
            if (--remaining <= 0) finish();
          };

          u.onerror = (e) => {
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

  // ========================================
  // REPLAY BLOCKED SPEECH
  // ========================================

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

  // ========================================
  // MICROPHONE STATUS
  // ========================================

  onStateRef.current = (state, previous) => {
    setMicState(state);

    if (state === "listening") {
      setMicError("");

      if (
        previous === "reconnecting" ||
        previous === "paused"
      ) {
        if (capture.current) return;

        void speak(
          pick(
            "Microphone reconnected. I am listening.",
            "माइक्रोफ़ोन फिर से जुड़ गया है। मैं सुन रही हूं।",
          ),
          { interrupt: false },
        );
      } else if (announceStart.current) {
        announceStart.current = false;

        if (capture.current) return;

        const stays =
          prefsRef.current.continuous_listening ||
          keepListening.current;

        void speak(
          stays
            ? pick(
                "Microphone on. I am listening. Say help to hear the commands.",
                "माइक्रोफ़ोन चालू है। आदेश सुनने के लिए मदद बोलें।",
              )
            : pick(
                "Listening for one command.",
                "एक आदेश सुन रही हूं।",
              ),
        );
      }
    } else if (state === "reconnecting") {
      if (capture.current) return;

      void speak(
        pick(
          "Voice recognition disconnected. Reconnecting.",
          "वॉइस रिकग्निशन का संपर्क टूट गया। दोबारा जोड़ रही हूं।",
        ),
        { interrupt: false },
      );
    } else if (state === "paused") {
      announce(
        pick(
          "Voice recognition is paused while this tab is in the background.",
          "यह टैब पीछे है, इसलिए वॉइस रिकग्निशन रुका हुआ है।",
        ),
      );
    } else if (
      state === "denied" ||
      state === "no-microphone" ||
      state === "failed" ||
      state === "unsupported"
    ) {
      const message = pick(...MIC_MESSAGES[state]);

      setMicError(message);
      void speak(message);
    } else if (
      state === "off" &&
      announceStop.current
    ) {
      announceStop.current = false;

      void speak(
        pick(
          "Microphone off.",
          "माइक्रोफ़ोन बंद।",
        ),
        { interrupt: false },
      );
    }
  };

  // ========================================
  // START LISTENING
  // ========================================

  const startListening = useCallback(() => {
    if (!voiceAllowedRef.current) return;

    if (engine.wanted || preflight.current) {
      return;
    }

    if (!recognitionCtor()) {
      onStateRef.current("unsupported", "off");
      return;
    }

    setMicError("");
    announceStart.current = true;

    const begin = () => {
      preflight.current = false;

      if (!voiceAllowedRef.current) return;

      engine.start();
    };

    const media = navigator.mediaDevices as
      | MediaDevices
      | undefined;

    if (!media?.getUserMedia) {
      begin();
      return;
    }

    preflight.current = true;
    setMicState("starting");

    media.getUserMedia({ audio: true }).then(
      (stream) => {
        stream
          .getTracks()
          .forEach((track) => track.stop());

        begin();
      },

      (err: unknown) => {
        preflight.current = false;

        const name =
          err instanceof DOMException
            ? err.name
            : "";

        if (
          name === "NotAllowedError" ||
          name === "SecurityError"
        ) {
          engine.fail("denied");
        } else if (
          name === "NotFoundError" ||
          name === "OverconstrainedError" ||
          name === "NotReadableError"
        ) {
          engine.fail("no-microphone");
        } else {
          begin();
        }
      },
    );
  }, [engine]);

  // ========================================
  // STOP LISTENING
  // ========================================

  const stopListening = useCallback(() => {
    const pending = capture.current;

    capture.current = null;
    keepListening.current = false;

    pending?.onCancel?.();

    if (!engine.wanted) {
      engine.stop();
      return;
    }

    announceStop.current = true;
    engine.stop();
  }, [engine]);

  useEffect(() => {
    if (!voiceAllowed) {
      engine.stop();
      stopSpeaking();

      keepListening.current = false;
      capture.current = null;
      blockedText.current = null;

      setLastHeard("");
      setStatus("");
      setMicError("");
    }
  }, [voiceAllowed, engine, stopSpeaking]);

  const toggleListening = useCallback(() => {
    if (engine.wanted || preflight.current) {
      stopListening();
    } else {
      startListening();
    }
  }, [engine, startListening, stopListening]);

  const restartListening = useCallback(() => {
    announceStop.current = false;
    engine.stop();
    startListening();
  }, [engine, startListening]);

  // ========================================
  // CAPTURE ROLL NUMBER / PASSWORD
  // ========================================

  const clearCapture = useCallback(() => {
    capture.current = null;

    if (langOverride.current) {
      langOverride.current = null;
      engine.refreshLanguage();
    }
  }, [engine]);

  const captureNext = useCallback(
    (
      handler: (heard: string) => void,
      options?: CaptureOptions,
    ) => {
      const currentCapture: Capture = {
        handler,
        secret: options?.secret ?? false,
        onCancel: options?.onCancel ?? null,
      };

      capture.current = currentCapture;

      // Keep microphone active during input capture.
      keepListening.current = true;

      if (
        options?.lang &&
        options.lang !== langRef.current
      ) {
        langOverride.current = options.lang;
        engine.refreshLanguage();
      }

      return () => {
        if (capture.current === currentCapture) {
          clearCapture();
        }
      };
    },
    [engine, clearCapture],
  );

  // ========================================
  // SPEECH SPEED
  // ========================================

  const changeRate = useCallback(
    (delta: number) => {
      const next = Math.min(
        2,
        Math.max(
          0.5,
          Math.round(
            (prefsRef.current.speech_rate + delta) *
              10,
          ) / 10,
        ),
      );

      prefsRef.current = {
        ...prefsRef.current,
        speech_rate: next,
      };

      (persist.current?.prefs ?? setPrefs)({
        speech_rate: next,
      });

      void speak(
        pick(
          `Speech speed ${next}.`,
          `बोलने की गति ${next}।`,
        ),
      );
    },
    [pick, setPrefs, speak],
  );

  // ========================================
  // CHANGE LANGUAGE
  // ========================================

  const changeLanguage = useCallback(
    (target: "hi" | "en") => {
      const code =
        target === "hi" ? "hi-IN" : "en-IN";

      langRef.current = code;

      setLanguage(code);
      persist.current?.language?.(code);

      void speak(
        target === "hi"
          ? "अब मैं हिंदी में बोलूंगी और हिंदी आदेश सुनूंगी।"
          : "I will now speak in English and listen for English commands.",
      );
    },
    [setLanguage, speak],
  );

  useEffect(() => {
    engine.refreshLanguage();
  }, [engine, language]);

  // ========================================
  // MAIN COMMAND DISPATCH
  // ========================================

  const dispatch = useCallback(
    (heard: string) => {
      if (!voiceAllowedRef.current) return;

      const text = heard.trim();

      if (!text) return;

      // IMPORTANT:
      // Capture input before parsing commands.
      // Roll number and password are not commands.

      const pending = capture.current;

      if (pending) {
        if (pending.secret) {
          clearCapture();

          // Never expose password in lastHeard.
          setLastHeard("(hidden)");

          pending.handler(text);
          return;
        }

        const command = parseCommand(text);

        if (
          command.type === "cancel" ||
          command.type === "stop_listening"
        ) {
          clearCapture();

          setLastHeard("Capture cancelled");
          pending.onCancel?.();

          return;
        }

        clearCapture();

        setLastHeard(text);

        // Send roll number to auth.tsx.
        pending.handler(text);

        return;
      }

      setLastHeard(text);

      const command = parseCommand(text);

      // Stop speaking immediately.

      if (command.type === "stop_speaking") {
        stopSpeaking();
        return;
      }

      // Open student login page.

      if (
        command.type === "open_login" &&
        pathname !== "/auth"
      ) {
        void navigate({
          to: "/auth",
          search: { role: "student" },
        });

        return;
      }

      // Give the current page first priority.

      for (
        let i = handlers.current.length - 1;
        i >= 0;
        i--
      ) {
        if (handlers.current[i]?.(command, text)) {
          return;
        }
      }

      switch (command.type) {
        case "stop_listening":
          stopListening();
          break;

        case "help":
          void speak(
            pick(PORTAL_HELP, PORTAL_HELP_HI),
          );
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
          void speak(
            statusRef.current ||
              pick(
                "There is nothing to repeat yet.",
                "दोहराने के लिए अभी कुछ नहीं है।",
              ),
          );
          break;

        default:
          void speak(
            pick(
              "Command not recognized. Please try again, or say help.",
              "आदेश समझ नहीं आया। दोबारा बोलें या मदद बोलें।",
            ),
          );
      }
    },
    [
      changeLanguage,
      changeRate,
      clearCapture,
      navigate,
      pathname,
      pick,
      speak,
      stopListening,
      stopSpeaking,
    ],
  );

  // ========================================
  // HANDLE RECOGNISED SPEECH
  // ========================================

  onTranscriptRef.current = (transcript) => {
    if (!voiceAllowedRef.current) return;

    const text = transcript.trim();

    if (!text) return;

    // Ignore assistant speech.
    if (
      speakingRef.current ||
      Date.now() < quietUntil.current
    ) {
      if (
        !capture.current &&
        parseCommand(text).type === "stop_speaking"
      ) {
        stopSpeaking();
      }

      return;
    }

    // IMPORTANT FIX:
    // Capture roll number and password BEFORE
    // duplicate checking and command recognition.

    if (capture.current) {
      dispatch(text);
      return;
    }

    const words = plainWords(text);

    // Ignore repeated assistant speech.

    if (
      words.split(" ").length >= 6 &&
      Date.now() - lastSpoken.current.at < 2500 &&
      lastSpoken.current.text.includes(words)
    ) {
      return;
    }

    // Duplicate guard only for normal commands.

    if (duplicate.current(text)) return;

    dispatch(text);

    if (
      !prefsRef.current.continuous_listening &&
      !keepListening.current &&
      !capture.current
    ) {
      engine.stop();
    }
  };

  // ========================================
  // KEEP LISTENING
  // ========================================

  const setKeepListening = useCallback(
    (keep: boolean) => {
      keepListening.current = keep;
    },
    [],
  );

  // ========================================
  // REGISTER PAGE COMMAND HANDLERS
  // ========================================

  const pushHandler = useCallback(
    (handler: VoiceHandler) => {
      handlers.current.push(handler);

      return () => {
        handlers.current =
          handlers.current.filter(
            (h) => h !== handler,
          );
      };
    },
    [],
  );

  // ========================================
  // PERSIST SETTINGS
  // ========================================

  const setPersist = useCallback(
    (next: Persist) => {
      persist.current = next;

      return () => {
        if (persist.current === next) {
          persist.current = null;
        }
      };
    },
    [],
  );

  // ========================================
  // MICROPHONE PERMISSION
  // ========================================

  useEffect(() => {
    let permission: PermissionStatus | null = null;
    let cancelled = false;

    const onPermission = () => {
      if (
        permission?.state === "denied" &&
        engine.wanted
      ) {
        engine.fail("denied");
      }
    };

    try {
      void navigator.permissions
        .query({
          name: "microphone" as PermissionName,
        })
        .then((p) => {
          if (cancelled) return;

          permission = p;

          p.addEventListener(
            "change",
            onPermission,
          );
        })
        .catch(() => undefined);
    } catch {
      // Browser does not support permission checks.
    }

    const media = navigator.mediaDevices as
      | MediaDevices
      | undefined;

    const onDevices = () => {
      if (!engine.wanted || !media) return;

      media
        .enumerateDevices()
        .then((list) => {
          if (
            !list.some(
              (d) => d.kind === "audioinput",
            )
          ) {
            engine.fail("no-microphone");
          }
        })
        .catch(() => undefined);
    };

    media?.addEventListener(
      "devicechange",
      onDevices,
    );

    const onVisibility = () =>
      engine.setHidden(document.hidden);

    document.addEventListener(
      "visibilitychange",
      onVisibility,
    );

    return () => {
      cancelled = true;

      permission?.removeEventListener(
        "change",
        onPermission,
      );

      media?.removeEventListener(
        "devicechange",
        onDevices,
      );

      document.removeEventListener(
        "visibilitychange",
        onVisibility,
      );
    };
  }, [engine]);

  // ========================================
  // KEYBOARD SHORTCUTS
  // ========================================

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!voiceAllowedRef.current) return;

      if (
        e.key === "Escape" &&
        speakingRef.current
      ) {
        stopSpeaking();
      }

      // Alt + V toggles microphone.

      if (
        e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        e.code === "KeyV"
      ) {
        e.preventDefault();
        toggleListening();
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, [stopSpeaking, toggleListening]);

  // ========================================
  // CLEANUP
  // ========================================

  useEffect(
    () => () => {
      engine.stop();

      if (
        typeof window !== "undefined" &&
        "speechSynthesis" in window
      ) {
        window.speechSynthesis.cancel();
      }
    },
    [engine],
  );

  // ========================================
  // CONTEXT VALUE
  // ========================================

  const listening =
    micState === "listening" ||
    micState === "starting" ||
    micState === "reconnecting" ||
    micState === "paused";

  const value = useMemo<VoiceValue>(
    () => ({
      ttsSupported,
      sttSupported,
      speaking,
      listening,
      micState,
      micError,
      lastHeard,
      status,
      voices,
      speak,
      announce,
      stopSpeaking,
      startListening,
      stopListening,
      toggleListening,
      restartListening,
      runText: dispatch,
      setKeepListening,
      pushHandler,
      pick,
      captureNext,
      changeRate,
      changeLanguage,
      setPersist,
    }),
    [
      ttsSupported,
      sttSupported,
      speaking,
      listening,
      micState,
      micError,
      lastHeard,
      status,
      voices,
      speak,
      announce,
      stopSpeaking,
      startListening,
      stopListening,
      toggleListening,
      restartListening,
      dispatch,
      setKeepListening,
      pushHandler,
      pick,
      captureNext,
      changeRate,
      changeLanguage,
      setPersist,
    ],
  );

  return (
    <VoiceContext.Provider value={value}>
      {children}

      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {polite}
      </div>

      <div
        className="sr-only"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        {assertive}
      </div>
    </VoiceContext.Provider>
  );
}

// ==========================================
// USE VOICE HOOK
// ==========================================

export function useVoice(): VoiceValue {
  const ctx = useContext(VoiceContext);

  if (!ctx) {
    throw new Error(
      "useVoice must be used inside VoiceProvider",
    );
  }

  return ctx;
}

// ==========================================
// PAGE COMMAND HANDLER HOOK
// ==========================================

export function useVoiceHandler(
  handler: VoiceHandler,
) {
  const { pushHandler } = useVoice();

  const ref = useRef(handler);
  ref.current = handler;

  useEffect(
    () =>
      pushHandler((command, heard) =>
        ref.current(command, heard),
      ),
    [pushHandler],
  );
}

// ==========================================
// AUTOMATIC PAGE SUMMARY
// ==========================================

export function usePageSummary(
  summary: string | null,
) {
  const { speak } = useVoice();
  const { prefs } = usePrefs();

  const spoken = useRef(false);
  const latest = useRef(summary);

  latest.current = summary;

  useEffect(() => {
    if (
      !summary ||
      spoken.current ||
      !prefs.auto_read
    ) {
      return;
    }

    spoken.current = true;
    void speak(summary);
  }, [summary, prefs.auto_read, speak]);

  useVoiceHandler((command) => {
    if (
      command.type !== "read_page" ||
      !latest.current
    ) {
      return false;
    }

    void speak(latest.current);

    return true;
  });
}