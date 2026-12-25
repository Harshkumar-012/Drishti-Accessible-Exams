import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDuplicateGuard, RecognitionEngine, RETRY_DELAYS_MS, type MicState, type RecognitionLike } from "@/lib/voice-engine";

class FakeRecognition implements RecognitionLike {
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: RecognitionLike["onresult"] = null;
  onerror: RecognitionLike["onerror"] = null;
  onend: RecognitionLike["onend"] = null;
  onstart: RecognitionLike["onstart"] = null;
  aborted = false;
  start() {}
  stop() {}
  abort() {
    this.aborted = true;
  }
}

function setup() {
  const made: FakeRecognition[] = [];
  const states: MicState[] = [];
  const heard: string[] = [];
  const engine = new RecognitionEngine({
    create: () => {
      const r = new FakeRecognition();
      made.push(r);
      return r;
    },
    getLang: () => "hi-IN",
    onState: (s) => states.push(s),
    onTranscript: (t) => heard.push(t),
  });
  const last = () => {
    const r = made.at(-1);
    if (!r) throw new Error("no recogniser was created");
    return r;
  };
  return { engine, made, states, heard, last };
}

describe("speech recognition lifecycle", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("never runs two recognisers at once", () => {
    const { engine, made, last } = setup();
    engine.start();
    engine.start();
    expect(made).toHaveLength(1);
    expect(last().lang).toBe("hi-IN");
  });

  it("reopens quietly when the browser ends a normal session", () => {
    const { engine, made, states, last } = setup();
    engine.start();
    last().onstart?.();
    vi.advanceTimersByTime(8000);
    last().onend?.();
    vi.advanceTimersByTime(300);
    expect(made).toHaveLength(2);
    expect(states).not.toContain("reconnecting");
    expect(engine.state).toBe("listening");
  });

  it("retries with growing delays and then stops instead of looping", () => {
    const { engine, made, last } = setup();
    engine.start();
    for (let i = 0; i <= RETRY_DELAYS_MS.length; i++) {
      const r = last();
      r.onstart?.();
      r.onerror?.({ error: "network" });
      r.onend?.();
      if (i < RETRY_DELAYS_MS.length) {
        expect(engine.state).toBe("reconnecting");
        vi.advanceTimersByTime((RETRY_DELAYS_MS[i] ?? 0) - 1);
        expect(made).toHaveLength(i + 1);
        vi.advanceTimersByTime(1);
        expect(made).toHaveLength(i + 2);
      }
    }
    expect(engine.state).toBe("failed");
    vi.advanceTimersByTime(120_000);
    expect(made).toHaveLength(RETRY_DELAYS_MS.length + 1);
  });

  it("stops when the microphone is refused", () => {
    const { engine, made, last } = setup();
    engine.start();
    last().onerror?.({ error: "not-allowed" });
    last().onend?.();
    expect(engine.state).toBe("denied");
    vi.advanceTimersByTime(120_000);
    expect(made).toHaveLength(1);
  });

  it("reports a missing microphone", () => {
    const { engine, last } = setup();
    engine.start();
    last().onerror?.({ error: "audio-capture" });
    last().onend?.();
    expect(engine.state).toBe("no-microphone");
  });

  it("pauses in a background tab and resumes when the tab returns", () => {
    const { engine, made, last } = setup();
    engine.start();
    last().onstart?.();
    engine.setHidden(true);
    expect(engine.state).toBe("paused");
    expect(last().aborted).toBe(true);
    engine.setHidden(false);
    expect(made).toHaveLength(2);
    last().onstart?.();
    expect(engine.state).toBe("listening");
  });

  it("passes on finished phrases only", () => {
    const { engine, heard, last } = setup();
    engine.start();
    last().onstart?.();
    last().onresult?.({
      resultIndex: 0,
      results: [Object.assign([{ transcript: " next question " }], { isFinal: true }), Object.assign([{ transcript: "prev" }], { isFinal: false })],
    });
    expect(heard).toEqual(["next question"]);
  });

  it("stays off after it is stopped", () => {
    const { engine, made, last } = setup();
    engine.start();
    last().onstart?.();
    engine.stop();
    vi.advanceTimersByTime(60_000);
    expect(engine.state).toBe("off");
    expect(made).toHaveLength(1);
  });
});

describe("duplicate commands", () => {
  it("ignores the same phrase repeated straight away", () => {
    const isDuplicate = createDuplicateGuard(1500);
    expect(isDuplicate("next question", 0)).toBe(false);
    expect(isDuplicate("Next question", 500)).toBe(true);
    expect(isDuplicate("next question", 3000)).toBe(false);
  });
});
