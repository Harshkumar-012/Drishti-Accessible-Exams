import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Field, fieldErrors, TextAreaField, TextField, ToggleRow } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage } from "@/components/ui-bits";
import { saveExam } from "@/lib/teacher.functions";

export interface ExamFormValues {
  id?: string;
  title: string;
  subject: string;
  description: string;
  instructions: string;
  mode: string;
  duration_minutes: number;
  negative_marks: number;
  starts_at: string | null;
  ends_at: string | null;
  show_result_instantly: boolean;
  allow_pause: boolean;
  max_pause_minutes: number;
}

export const EMPTY_EXAM: ExamFormValues = {
  title: "", subject: "", description: "",
  instructions: 'Listen to each question fully before answering. Say "read question" to hear it again, "select option A" to choose an answer and "next question" to move on. Say "submit exam" when you finish.',
  mode: "exam", duration_minutes: 30, negative_marks: 0, starts_at: null, ends_at: null, show_result_instantly: false, allow_pause: false, max_pause_minutes: 10,
};

const schema = z.object({
  title: z.string().trim().min(3, "Give the exam a title of at least 3 characters").max(150, "Keep the title under 150 characters"),
  subject: z.string().trim().min(2, "Enter a subject").max(80),
  description: z.string().trim().max(500, "Keep the description under 500 characters"),
  instructions: z.string().trim().max(3000, "Keep the instructions under 3,000 characters"),
  mode: z.enum(["exam", "practice"]),
  duration_minutes: z.number({ error: "Enter the duration in minutes" }).int("Use whole minutes").min(1, "Duration must be at least 1 minute").max(600, "Duration cannot exceed 600 minutes"),
  negative_marks: z.number({ error: "Enter a number" }).min(0, "Negative marks cannot be below 0").max(10),
  max_pause_minutes: z.number({ error: "Enter a number" }).int().min(0).max(120),
});

const toLocal = (iso: string | null) => {
  if (!iso) return "";
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const toIso = (local: string) => (local ? new Date(local).toISOString() : null);

export function ExamForm({ initial, onSaved }: { initial: ExamFormValues; onSaved: (id: string) => void }) {
  const queryClient = useQueryClient();
  const save = useServerFn(saveExam);
  const [form, setForm] = useState(initial);
  const [starts, setStarts] = useState(toLocal(initial.starts_at));
  const [ends, setEnds] = useState(toLocal(initial.ends_at));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: (data: z.infer<typeof schema> & { id?: string; starts_at: string | null; ends_at: string | null; show_result_instantly: boolean; allow_pause: boolean }) => save({ data }),
    onSuccess: async (r) => {
      await queryClient.invalidateQueries({ queryKey: ["teacher"] });
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success(initial.id ? "Exam saved" : "Exam created");
      onSaved(r.id);
    },
    onError: (e) => toast.error(errorMessage(e, "The exam could not be saved.")),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    const errs = parsed.success ? {} : fieldErrors(parsed.error.issues);
    if (starts && ends && new Date(ends) <= new Date(starts)) errs["ends_at"] = "The closing time must be after the opening time";
    setErrors(errs);
    if (!parsed.success || Object.keys(errs).length) return;
    mutation.mutate({ ...(initial.id ? { id: initial.id } : {}), ...parsed.data, starts_at: toIso(starts), ends_at: toIso(ends), show_result_instantly: form.show_result_instantly, allow_pause: form.allow_pause });
  };

  const num = (key: "duration_minutes" | "negative_marks" | "max_pause_minutes") => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value === "" ? Number.NaN : Number(e.target.value) });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-2">
      <section aria-labelledby="basics-heading" className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h2 id="basics-heading" className="text-xl font-bold">
          Basics
        </h2>
        <TextField label="Title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors["title"]} />
        <TextField label="Subject" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} error={errors["subject"]} />
        <Field label="Type" htmlFor="exam-mode" hint="Practice sets can be retaken and allow AI explanations. Exams allow one attempt and no AI help.">
          <Select value={form.mode} onValueChange={(v) => setForm({ ...form, mode: v })}>
            <SelectTrigger id="exam-mode">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="exam">Exam</SelectItem>
              <SelectItem value="practice">Practice set</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <TextAreaField label="Short description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} error={errors["description"]} />
        <TextAreaField label="Instructions read to students" rows={6} value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} error={errors["instructions"]} hint="These are spoken aloud before the exam starts, so write them the way you would say them." />
      </section>

      <section aria-labelledby="rules-heading" className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
        <h2 id="rules-heading" className="text-xl font-bold">
          Timing and marking
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Duration in minutes" type="number" inputMode="numeric" min={1} max={600} required value={Number.isNaN(form.duration_minutes) ? "" : form.duration_minutes} onChange={num("duration_minutes")} error={errors["duration_minutes"]} hint="Approved extra time is added per student." />
          <TextField label="Marks lost per wrong answer" type="number" inputMode="decimal" min={0} max={10} step={0.25} value={Number.isNaN(form.negative_marks) ? "" : form.negative_marks} onChange={num("negative_marks")} error={errors["negative_marks"]} hint="Applies to multiple-choice and true or false. Use 0 for none." />
          <TextField label="Opens at (optional)" type="datetime-local" value={starts} onChange={(e) => setStarts(e.target.value)} />
          <TextField label="Closes at (optional)" type="datetime-local" value={ends} onChange={(e) => setEnds(e.target.value)} error={errors["ends_at"]} />
        </div>
        <ToggleRow label="Show the result as soon as a student submits" description="When off, students see marks only after you publish the results." checked={form.show_result_instantly} onChange={(v) => setForm({ ...form, show_result_instantly: v })} />
        <ToggleRow label="Allow students to pause" description="The clock stops while paused, up to the limit below." checked={form.allow_pause} onChange={(v) => setForm({ ...form, allow_pause: v })} />
        {form.allow_pause && <TextField label="Total pause allowed, in minutes" type="number" inputMode="numeric" min={0} max={120} value={Number.isNaN(form.max_pause_minutes) ? "" : form.max_pause_minutes} onChange={num("max_pause_minutes")} error={errors["max_pause_minutes"]} />}
        <Button type="submit" size="lg" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Save aria-hidden="true" />}
          {mutation.isPending ? "Saving…" : initial.id ? "Save exam settings" : "Create exam and add questions"}
        </Button>
      </section>
    </form>
  );
}
