import { Keyboard, Mic, MicOff, Send, Square, Volume2 } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useVoice } from "./voice-provider";

export function MicButton({ className, size = "default" }: { className?: string; size?: "default" | "lg" }) {
  const { listening, toggleListening, sttSupported } = useVoice();
  return (
    <Button
      type="button"
      size={size}
      variant={listening ? "default" : "outline"}
      aria-pressed={listening}
      onClick={toggleListening}
      className={cn(listening && "animate-mic", className)}
      title="Alt + V"
    >
      {listening ? <Mic aria-hidden="true" /> : <MicOff aria-hidden="true" />}
      {listening ? "Microphone on" : sttSupported ? "Turn microphone on" : "Voice input unavailable"}
    </Button>
  );
}

/** Manual fallback for every voice feature: buttons, a typed command box and a text log of speech. */
export function VoicePanel({ placeholder = "Type a command, for example: open exams", compact = false }: { placeholder?: string; compact?: boolean }) {
  const { speaking, stopSpeaking, lastHeard, status, micError, sttSupported, ttsSupported, runText } = useVoice();
  const [text, setText] = useState("");
  const id = useId();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    runText(text);
    setText("");
  };

  return (
    <section aria-label="Voice assistant" className={cn("space-y-3", !compact && "rounded-2xl border border-border bg-card p-4 shadow-soft")}>
      <div className="flex flex-wrap items-center gap-2">
        <MicButton />
        <Button type="button" variant="outline" onClick={stopSpeaking} disabled={!speaking} title="Escape">
          <Square aria-hidden="true" />
          Stop speaking
        </Button>
      </div>
      {!sttSupported && <p className="text-sm text-muted-foreground">This browser has no speech recognition. Typed commands and keyboard shortcuts work everywhere; voice input works in Chrome and Edge.</p>}
      {!ttsSupported && <p className="text-sm text-muted-foreground">This browser has no built-in voice. Messages are sent to your screen reader instead.</p>}
      {micError && (
        <p role="alert" className="rounded-lg border border-destructive px-3 py-2 text-sm font-medium text-destructive">
          {micError}
        </p>
      )}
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
    </section>
  );
}
