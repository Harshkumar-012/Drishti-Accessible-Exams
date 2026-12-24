import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Field, TextAreaField, TextField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage, FieldError } from "@/components/ui-bits";
import { categorizeQuestion } from "@/lib/teacher.functions";
import { QUESTION_TYPE_LABEL } from "@/lib/types";

export interface QuestionDraft {
  id?: string;
  type: "mcq" | "true_false" | "fill_blank" | "descriptive";
  text: string;
  options: { key: string; text: string }[];
  correct: string;
  explanation: string;
  marks: number;
  topic: string;
  difficulty: "easy" | "medium" | "hard";
}

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export const emptyQuestion = (): QuestionDraft => ({
  type: "mcq", text: "", options: LETTERS.slice(0, 4).map((key) => ({ key, text: "" })), correct: "A", explanation: "", marks: 1, topic: "", difficulty: "medium",
});

export function QuestionEditor({ open, initial, subject, saving, onClose, onSave }: { open: boolean; initial: QuestionDraft; subject: string; saving: boolean; onClose: () => void; onSave: (q: QuestionDraft) => void }) {
  const [q, setQ] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const categorize = useServerFn(categorizeQuestion);
  const auto = useMutation({
    mutationFn: () => categorize({ data: { subject, text: q.text } }),
    onSuccess: (r) => {
      setQ((prev) => ({ ...prev, topic: r.topic, difficulty: r.difficulty }));
      toast.success(`Categorised as ${r.topic}, ${r.difficulty}`);
    },
    onError: (e) => toast.error(errorMessage(e, "The question could not be categorised.")),
  });

  const setType = (type: QuestionDraft["type"]) =>
    setQ((prev) => ({
      ...prev,
      type,
      options: type === "mcq" ? (prev.options.length >= 2 ? prev.options : emptyQuestion().options) : [],
      correct: type === "mcq" ? "A" : type === "true_false" ? "true" : "",
    }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (q.text.trim().length < 5) errs["text"] = "Write the question (at least 5 characters)";
    if (!(q.marks >= 0.5)) errs["marks"] = "Marks must be at least 0.5";
    if (q.type === "mcq") {
      if (q.options.some((o) => !o.text.trim())) errs["options"] = "Fill in every option, or remove the empty ones";
      else if (!q.options.some((o) => o.key === q.correct)) errs["options"] = "Choose which option is correct";
    }
    if (q.type === "fill_blank" && !q.correct.trim()) errs["correct"] = "Enter the accepted answer";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ ...q, text: q.text.trim(), options: q.type === "mcq" ? q.options.map((o) => ({ key: o.key, text: o.text.trim() })) : [] });
  };

  const relabel = (options: { key: string; text: string }[]) => options.map((o, i) => ({ key: LETTERS[i] ?? "A", text: o.text }));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{initial.id ? "Edit question" : "Add question"}</DialogTitle>
          <DialogDescription>Questions are read aloud, so avoid wording that depends on pictures, tables or layout.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} noValidate className="space-y-5">
          <Field label="Question type" htmlFor="q-type">
            <Select value={q.type} onValueChange={(v) => setType(v as QuestionDraft["type"])}>
              <SelectTrigger id="q-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(QUESTION_TYPE_LABEL).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <TextAreaField label="Question" required rows={3} value={q.text} onChange={(e) => setQ({ ...q, text: e.target.value })} error={errors["text"]} {...(q.type === "fill_blank" ? { hint: "Mark the gap with ______ (six underscores). It is read as “blank”." } : {})} />

          {q.type === "mcq" && (
            <fieldset>
              <legend className="mb-2 text-base font-semibold">Options. Select the correct one.</legend>
              <RadioGroup value={q.correct} onValueChange={(v) => setQ({ ...q, correct: v })} className="space-y-2">
                {q.options.map((o, i) => (
                  <div key={o.key} className="flex items-center gap-2">
                    <RadioGroupItem value={o.key} id={`opt-${o.key}`} aria-label={`Option ${o.key} is correct`} />
                    <Label htmlFor={`opt-text-${o.key}`} className="w-6 text-base font-bold">
                      {o.key}
                    </Label>
                    <Input id={`opt-text-${o.key}`} value={o.text} aria-label={`Option ${o.key} text`} onChange={(e) => setQ({ ...q, options: q.options.map((x, n) => (n === i ? { ...x, text: e.target.value } : x)) })} />
                    <Button type="button" variant="outline" size="icon" aria-label={`Remove option ${o.key}`} disabled={q.options.length <= 2} onClick={() => setQ({ ...q, options: relabel(q.options.filter((_, n) => n !== i)), correct: "A" })}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </RadioGroup>
              {q.options.length < 6 && (
                <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => setQ({ ...q, options: relabel([...q.options, { key: "", text: "" }]) })}>
                  <Plus aria-hidden="true" /> Add option
                </Button>
              )}
              <FieldError id="options-error" message={errors["options"]} />
            </fieldset>
          )}
          {q.type === "true_false" && (
            <fieldset>
              <legend className="mb-2 text-base font-semibold">Correct answer</legend>
              <RadioGroup value={q.correct} onValueChange={(v) => setQ({ ...q, correct: v })} className="flex gap-3">
                {["true", "false"].map((v) => (
                  <label key={v} htmlFor={`tf-${v}`} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 border-border px-4 font-semibold capitalize has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent has-data-[state=checked]:text-accent-foreground">
                    <RadioGroupItem id={`tf-${v}`} value={v} />
                    {v}
                  </label>
                ))}
              </RadioGroup>
            </fieldset>
          )}
          {q.type === "fill_blank" && <TextField label="Accepted answer" required value={q.correct} onChange={(e) => setQ({ ...q, correct: e.target.value })} error={errors["correct"]} hint="Separate alternatives with a vertical bar, for example: gravity|gravitation. Capital letters and spaces are ignored." />}
          {q.type === "descriptive" && <TextAreaField label="Model answer (for marking)" rows={3} value={q.correct} onChange={(e) => setQ({ ...q, correct: e.target.value })} hint="Used by you and by the AI marking suggestion. Students never see it during the exam." />}

          <TextAreaField label={q.type === "descriptive" ? "Marking notes" : "Explanation shown after the exam"} rows={2} value={q.explanation} onChange={(e) => setQ({ ...q, explanation: e.target.value })} />

          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Marks" type="number" inputMode="decimal" min={0.5} step={0.5} required value={Number.isNaN(q.marks) ? "" : q.marks} onChange={(e) => setQ({ ...q, marks: e.target.value === "" ? Number.NaN : Number(e.target.value) })} error={errors["marks"]} />
            <TextField label="Topic" value={q.topic} onChange={(e) => setQ({ ...q, topic: e.target.value })} />
            <Field label="Difficulty" htmlFor="q-difficulty">
              <Select value={q.difficulty} onValueChange={(v) => setQ({ ...q, difficulty: v as QuestionDraft["difficulty"] })}>
                <SelectTrigger id="q-difficulty">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Button type="button" variant="secondary" disabled={auto.isPending || q.text.trim().length < 5} onClick={() => auto.mutate()}>
            {auto.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Sparkles aria-hidden="true" />}
            {auto.isPending ? "Categorising…" : "Set topic and difficulty with AI"}
          </Button>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 aria-hidden="true" className="animate-spin" />}
              {saving ? "Saving…" : "Save question"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
