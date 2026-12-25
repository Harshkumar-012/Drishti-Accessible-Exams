import { Info, Keyboard, Loader2, Mic, MicOff, Minus, Pause, Plus, RefreshCw, Repeat, Send, Square, Volume2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { MicState } from "@/lib/voice-engine";
import { usePrefs } from "./prefs-provider";
import { useVoice } from "./voice-provider";

const STATE_TEXT: Record<MicState, string> = {
  off: "off",
  starting: "starting, waiting for permission",
  listening: "on and listening",
  reconnecting: "disconnected, reconnecting",
  paused: "paused while this tab is in the background",
  denied: "blocked by the browser",
  "no-microphone": "no microphone found",
  failed: "stopped after repeated errors",
  unsupported: "not available in this browser",
};

function StateIcon({ state }: { state: MicState }) {
  if (state === "listening") return <Mic aria-hidden="true" className="size-5 shrink-0" />;
  if (state === "starting" || state === "reconnecting") return <Loader2 aria-hidden="true" className="size-5 shrink-0 animate-spin" />;
  if (state === "paused") return <Pause aria-hidden="true" className="size-5 shrink-0" />;
  return <MicOff aria-hidden="true" className="size-5 shrink-0" />;
}

export function MicButton({ className, size = "default" }: { className?: string; size?: "default" | "lg" }) {
  const { listening, micState, toggleListening, sttSupported } = useVoice();
  const label = listening ? (micState === "listening" ? "Microphone on" : micState === "paused" ? "Microphone paused" : "Microphone connecting") : sttSupported ? "Turn microphone on" : "Voice input unavailable";
  return (
    <Button type="button" size={size} variant={listening ? "default" : "outline"} aria-pressed={listening} onClick={toggleListening} className={cn(micState === "listening" && "animate-mic", className)} title="Alt + V">
      {listening ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
      {label}
    </Button>
  );
}

/** The voice controls: a large microphone button, its status, help, repeat, restart, speed and language. */
export function VoiceDock({ className }: { className?: string }) {
  const { listening, micState, micError, toggleListening, restartListening, sttSupported, speaking, stopSpeaking, runText, changeRate, changeLanguage } = useVoice();
  const { prefs, language } = usePrefs();
  const hindi = language.startsWith("hi");
  const problem = micState === "denied" || micState === "no-microphone" || micState === "failed" || micState === "unsupported";

  return (
    <section aria-label="Voice controls" className={cn("space-y-3", className)}>
      <Button type="button" size="lg" variant={listening ? "default" : "outline"} aria-pressed={listening} onClick={toggleListening} title="Alt + V" className={cn("h-16 w-full text-lg", micState === "listening" && "animate-mic")}>
        {listening ? <Mic aria-hidden="true" className="size-6" /> : <MicOff aria-hidden="true" className="size-6" />}
        {listening ? "Voice mode is on" : "Turn on voice mode"}
      </Button>
      <p role="status" aria-live="polite" data-testid="mic-status" className={cn("flex items-center gap-2 rounded-lg border-2 px-3 py-2 font-semibold", problem ? "border-destructive" : listening ? "border-primary" : "border-border")}>
        <StateIcon state={micState} />
        <span>Microphone: {STATE_TEXT[micState]}</span>
      </p>
      {micError && (
        <p role="alert" className="rounded-lg border-2 border-destructive px-3 py-2 text-sm font-medium text-destructive">
          {micError}
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={() => runText("help")}>
          <Info aria-hidden="true" />
          Voice help
        </Button>
        <Button type="button" variant="outline" onClick={() => runText("repeat")}>
          <Repeat aria-hidden="true" />
          Repeat
        </Button>
        <Button type="button" variant="outline" onClick={restartListening} disabled={!sttSupported} className="col-span-2">
          <RefreshCw aria-hidden="true" />
          Restart voice recognition
        </Button>
        <Button type="button" variant="outline" onClick={stopSpeaking} disabled={!speaking} title="Escape" className="col-span-2">
          <Square aria-hidden="true" />
          Stop speaking
        </Button>
      </div>
      <div role="group" aria-label="Speech speed" className="flex items-center gap-2">
        <Button type="button" variant="outline" size="icon" aria-label="Speak slower" disabled={prefs.speech_rate <= 0.5} onClick={() => changeRate(-0.2)}>
          <Minus aria-hidden="true" />
        </Button>
        <p className="flex-1 text-center font-semibold">Speed {prefs.speech_rate.toFixed(1)}×</p>
        <Button type="button" variant="outline" size="icon" aria-label="Speak faster" disabled={prefs.speech_rate >= 2} onClick={() => changeRate(0.2)}>
          <Plus aria-hidden="true" />
        </Button>
      </div>
      <div role="group" aria-label="Voice language" className="grid grid-cols-2 gap-2">
        <Button type="button" variant={hindi ? "outline" : "default"} aria-pressed={!hindi} onClick={() => changeLanguage("en")}>
          English
        </Button>
        <Button type="button" variant={hindi ? "default" : "outline"} aria-pressed={hindi} lang="hi" onClick={() => changeLanguage("hi")}>
          हिंदी
        </Button>
      </div>
    </section>
  );
}

/** Voice controls plus the manual fallback: a typed command box and a text log of speech. */
export function VoicePanel({ placeholder = "Type a command, for example: open exams", compact = false }: { placeholder?: string; compact?: boolean }) {
  const { lastHeard, status, sttSupported, ttsSupported, runText } = useVoice();
  const [text, setText] = useState("");
  const id = useId();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    runText(text);
    setText("");
  };

  return (
    <div className={cn("space-y-3", !compact && "rounded-2xl border border-border bg-card p-4 shadow-soft")}>
      <VoiceDock />
      {!sttSupported && <p className="text-sm text-muted-foreground">This browser has no speech recognition. Typed commands and keyboard shortcuts work everywhere; voice input works in Chrome and Edge.</p>}
      {!ttsSupported && <p className="text-sm text-muted-foreground">This browser has no built-in voice. Messages are sent to your screen reader instead.</p>}
      <form onSubmit={submit} className="space-y-1.5">
        <Label htmlFor={id} className="flex items-center gap-1.5">
          <Keyboard aria-hidden="true" className="size-4" />
          Type a command
        </Label>
        <div className="flex gap-2">
          <Input id={id} value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} autoComplete="off" />
          <Button type="submit" size="icon" aria-label="Run command">
            <Send aria-hidden="true" />
          </Button>
        </div>
      </form>
      <dl className="grid gap-2 text-sm">
        <div className="rounded-lg bg-muted px-3 py-2">
          <dt className="flex items-center gap-1.5 font-semibold text-muted-foreground">
            <Mic aria-hidden="true" className="size-4" />
            Last heard
          </dt>
          <dd className="text-foreground">{lastHeard || "Nothing yet"}</dd>
        </div>
        <div className="rounded-lg bg-muted px-3 py-2">
          <dt className="flex items-center gap-1.5 font-semibold text-muted-foreground">
            <Volume2 aria-hidden="true" className="size-4" />
            Last spoken
          </dt>
          <dd className="text-foreground">{status || "Nothing yet"}</dd>
        </div>
      </dl>
    </div>
  );
}
