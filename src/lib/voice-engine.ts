/**
 * Speech recognition lifecycle, kept free of React so it can be tested on its own.
 * One recogniser at a time, restarts when the browser ends a session, backs off after
 * errors and gives up after a fixed number of failures instead of looping for ever.
 */

export interface RecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

export interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionResultEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export type MicState = "off" | "starting" | "listening" | "reconnecting" | "paused" | "denied" | "no-microphone" | "failed" | "unsupported";

export interface EngineOptions {
  /** Returns a new recogniser, or null when the browser has none. */
  create: () => RecognitionLike | null;
  getLang: () => string;
  onState: (state: MicState, previous: MicState) => void;
  onTranscript: (text: string) => void;
  maxFailures?: number;
}

/** Wait before each retry after a failed session. */
export const RETRY_DELAYS_MS = [500, 1000, 2000, 4000, 8000] as const;
/** A session that ran at least this long and ended without an error is the browser's normal timeout. */
const NORMAL_SESSION_MS = 1500;
/** A session this long proves the connection works again, so the failure count starts over. */
const HEALTHY_SESSION_MS = 10_000;

export class RecognitionEngine {
  private rec: RecognitionLike | null = null;
  private want = false;
  private current: MicState = "off";
  private failures = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private startedAt = 0;
  private lastError: string | null = null;
  private hidden = false;
  private readonly maxFailures: number;

  constructor(private readonly options: EngineOptions) {
    this.maxFailures = options.maxFailures ?? RETRY_DELAYS_MS.length;
  }

  get state(): MicState {
    return this.current;
  }

  /** True while the person wants the microphone on, even between sessions. */
  get wanted(): boolean {
    return this.want;
  }

  start(): void {
    if (this.want) return;
    this.want = true;
    this.failures = 0;
    this.spawn();
  }

  stop(): void {
    this.want = false;
    this.clearTimer();
    this.drop();
    this.set("off");
  }

  /** Stops for a reason the person has to fix, such as a blocked or missing microphone. */
  fail(state: "denied" | "no-microphone"): void {
    this.want = false;
    this.clearTimer();
    this.drop();
    this.set(state);
  }

  /** Recognition is paused while the tab is in the background and resumes when it returns. */
  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    if (!this.want) return;
    if (hidden) {
      this.clearTimer();
      this.drop();
      this.set("paused");
    } else if (!this.rec && !this.timer) {
      this.failures = 0;
      this.spawn();
    }
  }

  /** Reopens the recogniser so a changed language takes effect. */
  refreshLanguage(): void {
    if (!this.want || this.hidden || (!this.rec && !this.timer)) return;
    this.clearTimer();
    this.drop();
    this.schedule(300);
  }

  private set(next: MicState): void {
    if (next === this.current) return;
    const previous = this.current;
    this.current = next;
    this.options.onState(next, previous);
  }

  private clearTimer(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  private schedule(ms: number): void {
    this.clearTimer();
    this.timer = setTimeout(() => {
      this.timer = null;
      this.spawn();
    }, ms);
  }

  /** Detaches and aborts the running recogniser so its late events are ignored. */
  private drop(): void {
    const r = this.rec;
    this.rec = null;
    if (!r) return;
    r.onstart = null;
    r.onresult = null;
    r.onerror = null;
    r.onend = null;
    try {
      r.abort();
    } catch {
      /* already stopped */
    }
  }

  private spawn(): void {
    if (!this.want || this.rec) return;
    if (this.hidden) {
      this.set("paused");
      return;
    }
    const r = this.options.create();
    if (!r) {
      this.want = false;
      this.set("unsupported");
      return;
    }
    this.rec = r;
    this.lastError = null;
    this.startedAt = 0;
    let fatal: "denied" | "no-microphone" | null = null;
    r.lang = this.options.getLang();
    r.continuous = true;
    r.interimResults = false;
    r.onstart = () => {
      if (this.rec !== r) return;
      this.startedAt = Date.now();
      this.set("listening");
    };
    r.onresult = (e) => {
      if (this.rec !== r) return;
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        const transcript = result?.[0]?.transcript.trim() ?? "";
        if (!result?.isFinal || !transcript) continue;
        this.failures = 0;
        this.options.onTranscript(transcript);
      }
    };
    r.onerror = (e) => {
      if (this.rec !== r) return;
      this.lastError = e.error;
      if (e.error === "not-allowed" || e.error === "service-not-allowed") fatal = "denied";
      else if (e.error === "audio-capture") fatal = "no-microphone";
    };
    r.onend = () => {
      if (this.rec !== r) return;
      this.rec = null;
      if (fatal) {
        this.want = false;
        this.set(fatal);
        return;
      }
      this.handleEnd();
    };
    if (this.current !== "listening" && this.current !== "reconnecting" && this.current !== "paused") this.set("starting");
    try {
      r.start();
    } catch {
      this.rec = null;
      this.retry();
    }
  }

  private handleEnd(): void {
    if (!this.want) {
      this.set("off");
      return;
    }
    if (this.hidden) {
      this.set("paused");
      return;
    }
    const ran = this.startedAt ? Date.now() - this.startedAt : 0;
    if (ran >= HEALTHY_SESSION_MS) this.failures = 0;
    const quiet = this.lastError === null || this.lastError === "no-speech";
    if (quiet && ran >= NORMAL_SESSION_MS) {
      // Browsers end every session after a while; reopening it is not a failure.
      this.schedule(250);
      return;
    }
    this.retry();
  }

  private retry(): void {
    this.failures++;
    if (this.failures > this.maxFailures) {
      this.want = false;
      this.set("failed");
      return;
    }
    this.set("reconnecting");
    this.schedule(RETRY_DELAYS_MS[Math.min(this.failures, RETRY_DELAYS_MS.length) - 1] ?? 8000);
  }
}

/** Reports a phrase as a duplicate when the same words arrive again within the window. */
export function createDuplicateGuard(windowMs = 1500): (text: string, now?: number) => boolean {
  let last = "";
  let at = Number.NEGATIVE_INFINITY;
  return (text, now = Date.now()) => {
    const key = text.trim().toLowerCase();
    const duplicate = key === last && now - at < windowMs;
    last = key;
    at = now;
    return duplicate;
  };
}
