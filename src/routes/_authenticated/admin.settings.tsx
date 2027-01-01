import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField, TextField, ToggleRow } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { errorMessage, PageHeader } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { saveSystemSettings } from "@/lib/admin.functions";
import { settingsQuery } from "@/lib/teacher-queries";

export const Route = createFileRoute("/_authenticated/admin/settings")({
  head: () => ({ meta: [{ title: "Platform settings – स्वरlekh" }, { name: "description", content: "Languages, accessibility defaults and system settings." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
  loader: ({ context }) => context.queryClient.ensureQueryData(settingsQuery),
  component: SettingsPage,
});

function SettingsPage() {
  const { data } = useSuspenseQuery(settingsQuery);
  const queryClient = useQueryClient();
  const save = useServerFn(saveSystemSettings);
  const [s, setS] = useState(data);
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: () => save({ data: s }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Settings saved");
    },
    onError: (e) => toast.error(errorMessage(e, "The settings could not be saved.")),
  });
  const submit = () => {
    if (s.languages.some((l) => l.code.trim().length < 2 || l.label.trim().length < 2)) return setError("Every language needs a code such as hi-IN and a name.");
    if (!s.languages.some((l) => l.enabled)) return setError("Keep at least one language enabled.");
    if (!(s.sessionTimeoutMinutes >= 5 && s.sessionTimeoutMinutes <= 480)) return setError("The session timeout must be between 5 and 480 minutes.");
    setError("");
    mutation.mutate();
  };
  const num = (v: string, fallback: number) => (v === "" || Number.isNaN(Number(v)) ? fallback : Number(v));

  return (
    <>
      <PageHeader
        title="Platform settings"
        description="Defaults for new accounts, available languages and security settings."
        actions={
          <Button type="button" disabled={mutation.isPending} onClick={submit}>
            {mutation.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Save aria-hidden="true" />}
            {mutation.isPending ? "Saving…" : "Save settings"}
          </Button>
        }
      />
      {error && (
        <p role="alert" className="mb-4 rounded-xl border-2 border-destructive p-4 font-semibold text-destructive">
          {error}
        </p>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="access-heading" className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 id="access-heading" className="text-xl font-bold">
            Accessibility defaults for new accounts
          </h2>
          <p className="text-muted-foreground">Each person can change these for themselves afterwards.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Speaking speed" type="number" min={0.5} max={2} step={0.1} value={s.defaultSpeechRate} onChange={(e) => setS({ ...s, defaultSpeechRate: Math.min(2, Math.max(0.5, num(e.target.value, 1))) })} hint="0.5 is slow, 1 is normal, 2 is fast." />
            <TextField label="Text size" type="number" min={0.85} max={2} step={0.05} value={s.defaultFontScale} onChange={(e) => setS({ ...s, defaultFontScale: Math.min(2, Math.max(0.85, num(e.target.value, 1))) })} hint="1 is normal, 2 is double size." />
            <TextField label="Announce time every (minutes)" type="number" min={0} max={60} value={s.defaultTimerAnnounceMinutes} onChange={(e) => setS({ ...s, defaultTimerAnnounceMinutes: Math.min(60, Math.max(0, Math.round(num(e.target.value, 10)))) })} hint="0 keeps only the 15, 5 and 1 minute warnings." />
          </div>
          <ToggleRow label="High contrast by default" description="New accounts start in the black, white and yellow theme." checked={s.defaultHighContrast} onChange={(v) => setS({ ...s, defaultHighContrast: v })} />
        </section>

        <section aria-labelledby="system-heading" className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 id="system-heading" className="text-xl font-bold">
            System
          </h2>
          <ToggleRow label="Allow new registrations" description="When off, only administrators can create accounts." checked={s.registrationOpen} onChange={(v) => setS({ ...s, registrationOpen: v })} />
          <TextField label="Sign out after idle time (minutes)" type="number" min={5} max={480} value={s.sessionTimeoutMinutes} onChange={(e) => setS({ ...s, sessionTimeoutMinutes: Math.round(num(e.target.value, 60)) })} hint="Never applies during an exam." />
          <TextAreaField label="Message on the support page" rows={2} maxLength={300} value={s.supportMessage} onChange={(e) => setS({ ...s, supportMessage: e.target.value })} />
        </section>

        <section aria-labelledby="lang-heading" className="rounded-2xl border border-border bg-card p-6 shadow-soft lg:col-span-2">
          <h2 id="lang-heading" className="text-xl font-bold">
            Languages
          </h2>
          <p className="mt-1 text-muted-foreground">Used for the voice, speech recognition and translating exam instructions. Whether a voice exists for a language depends on each person's device.</p>
          <ul className="mt-4 space-y-2">
            {s.languages.map((l, i) => (
              <li key={i} className="grid grid-cols-[8rem_minmax(0,1fr)_auto_auto] items-center gap-2">
                <Input aria-label={`Language ${i + 1} code`} value={l.code} placeholder="hi-IN" onChange={(e) => setS({ ...s, languages: s.languages.map((x, n) => (n === i ? { ...x, code: e.target.value } : x)) })} />
                <Input aria-label={`Language ${i + 1} name`} value={l.label} placeholder="Hindi" onChange={(e) => setS({ ...s, languages: s.languages.map((x, n) => (n === i ? { ...x, label: e.target.value } : x)) })} />
                <Switch aria-label={`${l.label || "Language"} enabled`} checked={l.enabled} onCheckedChange={(v) => setS({ ...s, languages: s.languages.map((x, n) => (n === i ? { ...x, enabled: v } : x)) })} />
                <Button type="button" variant="outline" size="icon" aria-label={`Remove ${l.label || "language"}`} disabled={s.languages.length <= 1} onClick={() => setS({ ...s, languages: s.languages.filter((_, n) => n !== i) })}>
                  <Trash2 aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
          <Button type="button" variant="outline" className="mt-3" onClick={() => setS({ ...s, languages: [...s.languages, { code: "", label: "", enabled: true }] })}>
            <Plus aria-hidden="true" /> Add language
          </Button>
        </section>
      </div>
    </>
  );
}
