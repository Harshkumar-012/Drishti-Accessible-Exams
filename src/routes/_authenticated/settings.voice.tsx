import { createFileRoute } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { usePrefs } from "@/components/prefs-provider";
import { ToggleRow } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { PageHeader } from "@/components/ui-bits";
import { VoicePanel } from "@/components/voice-panel";
import { useVoice } from "@/components/voice-provider";
import { guard, useSavePrefs } from "@/hooks/use-me";
import { EXAM_HELP } from "@/lib/voice-commands";

export const Route = createFileRoute("/_authenticated/settings/voice")({
  head: () => ({ meta: [{ title: "Voice assistant settings – स्वरlekh" }, { name: "description", content: "Speech speed, pitch, volume, voice and microphone behaviour." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient),
  component: VoiceSettings,
});

const SAMPLE = "This is how स्वरlekh will read your questions. Question 1. Which planet is known as the Red Planet? Option A: Venus. Option B: Mars.";

function VoiceSettings() {
  const { prefs, language } = usePrefs();
  const save = useSavePrefs();
  const { speak, voices, ttsSupported, sttSupported } = useVoice();
  const base = language.split("-")[0] ?? "en";
  const matching = voices.filter((v) => v.lang.startsWith(base));
  const list = matching.length ? matching : voices;

  const sliders = [
    { key: "speech_rate" as const, label: "Speaking speed", min: 0.5, max: 2, step: 0.1, format: (v: number) => `${v.toFixed(1)}×` },
    { key: "speech_pitch" as const, label: "Pitch", min: 0, max: 2, step: 0.1, format: (v: number) => v.toFixed(1) },
    { key: "speech_volume" as const, label: "Volume", min: 0, max: 1, step: 0.05, format: (v: number) => `${Math.round(v * 100)}%` },
  ];

  return (
    <>
      <PageHeader title="Voice assistant settings" description="How स्वरlekh speaks to you and listens to you. Changes are saved to your account." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="speech-heading" className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 id="speech-heading" className="text-xl font-bold">
            Speech
          </h2>
          {!ttsSupported && <p role="status" className="rounded-xl bg-muted p-4">This browser has no built-in voice. Messages are sent to your screen reader instead.</p>}
          <ToggleRow label="Built-in voice" description="स्वरlekh reads pages, questions and confirmations aloud. Turn off if your screen reader already does this." checked={prefs.voice_enabled} onChange={(v) => save({ voice_enabled: v })} />
          {sliders.map((s) => (
            <div key={s.key}>
              <div className="mb-3 flex items-center justify-between">
                <Label id={`${s.key}-label`} className="text-base font-semibold">
                  {s.label}
                </Label>
                <output className="font-display text-xl font-extrabold text-primary">{s.format(prefs[s.key])}</output>
              </div>
              <Slider aria-labelledby={`${s.key}-label`} min={s.min} max={s.max} step={s.step} value={[prefs[s.key]]} onValueChange={([v]) => v !== undefined && save({ [s.key]: v })} />
            </div>
          ))}
          <div>
            <Label htmlFor="voice-select" className="mb-1.5 block text-base font-semibold">
              Voice
            </Label>
            <Select value={prefs.voice_uri || "default"} onValueChange={(v) => save({ voice_uri: v === "default" ? "" : v })}>
              <SelectTrigger id="voice-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Automatic for your language</SelectItem>
                {list.map((v) => (
                  <SelectItem key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1.5 text-sm text-muted-foreground">Voices come from your device. Your language is set on the Profile page.</p>
          </div>
          <Button type="button" size="lg" onClick={() => void speak(SAMPLE, { force: true })}>
            <Play aria-hidden="true" /> Test the voice
          </Button>
        </section>

        <div className="space-y-6">
          <section aria-labelledby="listen-heading" className="space-y-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 id="listen-heading" className="text-xl font-bold">
              Listening and announcements
            </h2>
            {!sttSupported && <p role="status" className="rounded-xl bg-muted p-4">This browser has no speech recognition. Typed commands and keyboard shortcuts still work. Voice input works in Chrome and Edge.</p>}
            <ToggleRow label="Keep listening" description="The microphone stays on after each command. When off, it listens for one command each time you press Alt and V." checked={prefs.continuous_listening} onChange={(v) => save({ continuous_listening: v })} />
            <ToggleRow label="Read pages and questions automatically" description="Each page and each new question is read as soon as it opens." checked={prefs.auto_read} onChange={(v) => save({ auto_read: v })} />
            <div>
              <Label htmlFor="announce-select" className="mb-1.5 block text-base font-semibold">
                Announce the time remaining
              </Label>
              <Select value={String(prefs.timer_announce_minutes)} onValueChange={(v) => save({ timer_announce_minutes: Number(v) })}>
                <SelectTrigger id="announce-select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Only the 15, 5 and 1 minute warnings</SelectItem>
                  <SelectItem value="5">Every 5 minutes</SelectItem>
                  <SelectItem value="10">Every 10 minutes</SelectItem>
                  <SelectItem value="15">Every 15 minutes</SelectItem>
                  <SelectItem value="30">Every 30 minutes</SelectItem>
                </SelectContent>
              </Select>
              <p className="mt-1.5 text-sm text-muted-foreground">Warnings at 15, 5 and 1 minute are always spoken.</p>
            </div>
          </section>
          <section aria-labelledby="try-heading" className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 id="try-heading" className="mb-3 text-xl font-bold">
              Try the microphone
            </h2>
            <VoicePanel compact placeholder="For example: open dashboard" />
          </section>
        </div>

        <section aria-labelledby="commands-heading" className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <h2 id="commands-heading" className="text-xl font-bold">
            Voice commands
          </h2>
          <div className="mt-3 grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["Start exam", "Opens or continues an exam"], ["Read question / Repeat question", "Reads the current question"], ["Next question / Previous question", "Moves between questions"],
              ["Go to question number 5", "Jumps to a question"], ["Select option A", "Chooses an answer"], ["Select true / Select false", "Answers a true or false question"],
              ["Start dictation / Stop dictation", "Speaks a written answer"], ["Answer, then your words", "Fills in a blank"], ["Save answer", "Saves immediately"],
              ["Bookmark", "Marks a question for review"], ["Time remaining", "Says how long is left"], ["Status", "Says what is answered"],
              ["Submit exam, then Confirm", "Finishes the exam"], ["Stop speaking", "Interrupts the voice"], ["Help", "Lists the commands"],
            ].map(([c, d]) => (
              <p key={c} className="border-b border-border py-2">
                <span className="font-bold">“{c}”</span>
                <span className="block text-sm text-muted-foreground">{d}</span>
              </p>
            ))}
          </div>
          <Button type="button" variant="outline" className="mt-4" onClick={() => void speak(EXAM_HELP, { force: true })}>
            <Play aria-hidden="true" /> Hear the exam commands
          </Button>
        </section>
      </div>
    </>
  );
}
