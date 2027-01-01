import { createFileRoute } from "@tanstack/react-router";
import { Contrast, Moon, RotateCcw, Sun } from "lucide-react";
import { usePrefs } from "@/components/prefs-provider";
import { Button } from "@/components/ui/button";
import { ToggleRow } from "@/components/form-field";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { PageHeader } from "@/components/ui-bits";
import { useVoice } from "@/components/voice-provider";
import { guard, useSavePrefs } from "@/hooks/use-me";
import { DEFAULT_PREFS } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/settings/accessibility")({
  head: () => ({ meta: [{ title: "Accessibility settings – स्वरlekh" }, { name: "description", content: "Theme, contrast, text size, spacing and motion." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient),
  component: AccessibilitySettings,
});

function AccessibilitySettings() {
  const { prefs } = usePrefs();
  const save = useSavePrefs();
  const { speak } = useVoice();

  const change = (next: Parameters<typeof save>[0], spoken: string) => {
    save(next);
    void speak(spoken);
  };

  return (
    <>
      <PageHeader
        title="Accessibility settings"
        description="Changes apply at once and are saved to your account, so they follow you to any device."
        actions={
          <Button type="button" variant="outline" onClick={() => change({ theme: DEFAULT_PREFS.theme, high_contrast: false, font_scale: 1, spacing: "normal", reduced_motion: false }, "Display settings reset.")}>
            <RotateCcw aria-hidden="true" /> Reset display
          </Button>
        }
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="display-heading" className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 id="display-heading" className="text-xl font-bold">
            Colours
          </h2>
          <fieldset>
            <legend className="mb-2 text-base font-semibold">Theme</legend>
            <RadioGroup value={prefs.theme} onValueChange={(v) => change({ theme: v }, `${v} theme on.`)} className="grid grid-cols-2 gap-3">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
              ].map((o) => (
                <label key={o.value} htmlFor={`theme-${o.value}`} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-border px-4 py-3 font-semibold has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent has-data-[state=checked]:text-accent-foreground">
                  <RadioGroupItem id={`theme-${o.value}`} value={o.value} />
                  <o.icon aria-hidden="true" className="size-5" />
                  {o.label}
                </label>
              ))}
            </RadioGroup>
          </fieldset>
          <ToggleRow label="High contrast" description="Black background, white text and yellow highlights." checked={prefs.high_contrast} onChange={(v) => change({ high_contrast: v }, `High contrast ${v ? "on" : "off"}.`)} />
          <ToggleRow label="Reduce motion" description="Turns off animations and transitions." checked={prefs.reduced_motion} onChange={(v) => change({ reduced_motion: v }, `Reduced motion ${v ? "on" : "off"}.`)} />
        </section>

        <section aria-labelledby="text-heading" className="space-y-6 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 id="text-heading" className="text-xl font-bold">
            Text
          </h2>
          <div>
            <div className="mb-3 flex items-center justify-between">
              <Label id="size-label" className="text-base font-semibold">
                Text size
              </Label>
              <output className="font-display text-xl font-extrabold text-primary">{Math.round(prefs.font_scale * 100)}%</output>
            </div>
            <Slider aria-labelledby="size-label" min={0.85} max={2} step={0.05} value={[prefs.font_scale]} onValueChange={([v]) => v !== undefined && save({ font_scale: v })} onValueCommit={([v]) => v !== undefined && void speak(`Text size ${Math.round(v * 100)} percent.`)} />
            <div className="mt-3 flex flex-wrap gap-2">
              {[1, 1.25, 1.5, 2].map((v) => (
                <Button key={v} type="button" variant={prefs.font_scale === v ? "default" : "outline"} size="sm" aria-pressed={prefs.font_scale === v} onClick={() => change({ font_scale: v }, `Text size ${v * 100} percent.`)}>
                  {v * 100}%
                </Button>
              ))}
            </div>
          </div>
          <fieldset>
            <legend className="mb-2 text-base font-semibold">Spacing between letters and lines</legend>
            <RadioGroup value={prefs.spacing} onValueChange={(v) => change({ spacing: v }, `${v} spacing.`)} className="grid gap-3 sm:grid-cols-3">
              {[
                { value: "normal", label: "Normal" },
                { value: "relaxed", label: "Relaxed" },
                { value: "wide", label: "Wide" },
              ].map((o) => (
                <label key={o.value} htmlFor={`spacing-${o.value}`} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-border px-4 py-3 font-semibold has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent has-data-[state=checked]:text-accent-foreground">
                  <RadioGroupItem id={`spacing-${o.value}`} value={o.value} />
                  {o.label}
                </label>
              ))}
            </RadioGroup>
          </fieldset>
          <div className="rounded-xl bg-muted p-4">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-muted-foreground">
              <Contrast aria-hidden="true" className="size-4" /> Preview
            </p>
            <p className="mt-2 text-lg">Which part of the plant cell is responsible for photosynthesis? Option A: Mitochondria. Option B: Chloroplast.</p>
          </div>
        </section>

        <section aria-labelledby="assistive-heading" className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <h2 id="assistive-heading" className="text-xl font-bold">
            Screen readers and braille displays
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-lg">
            <li>Every page works with NVDA, JAWS, VoiceOver and TalkBack. Page titles take focus when a page opens, and changes are announced through live regions.</li>
            <li>Questions, options and results are plain text, so a refreshable braille display shows them exactly as written.</li>
            <li>If your screen reader already speaks everything, turn off the built-in voice under Voice assistant so you do not hear things twice.</li>
            <li>Every chart has a “show as a table” option with the same numbers.</li>
          </ul>
        </section>
      </div>
    </>
  );
}
