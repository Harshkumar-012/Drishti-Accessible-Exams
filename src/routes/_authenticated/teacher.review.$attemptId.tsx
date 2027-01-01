import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, Loader2, Sparkles, XCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField, TextField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { errorMessage, formatDate, PageHeader, StatusBadge } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { reviewQuery } from "@/lib/teacher-queries";
import { aiEvaluateAttempt, saveReview } from "@/lib/teacher.functions";

export const Route = createFileRoute("/_authenticated/teacher/review/$attemptId")({
  head: () => ({ meta: [{ title: "Review answers – स्वरlekh" }, { name: "description", content: "Review and mark a student's answers." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(reviewQuery(params.attemptId)),
  component: ReviewPage,
});

function ReviewPage() {
  const { attemptId } = Route.useParams();
  const { data } = useSuspenseQuery(reviewQuery(attemptId));
  const queryClient = useQueryClient();
  const evaluate = useServerFn(aiEvaluateAttempt);
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["teacher"] });
  const ai = useMutation({
    mutationFn: () => evaluate({ data: { id: attemptId } }),
    onSuccess: async (r) => {
      await refresh();
      toast.success(r.evaluated ? `AI suggested marks for ${r.evaluated} ${r.evaluated === 1 ? "answer" : "answers"}. Check each one before saving.` : "There are no unreviewed written answers.");
    },
    onError: (e) => toast.error(errorMessage(e, "AI suggestions are not available right now.")),
  });
  const pending = data.items.filter((i) => i.type === "descriptive" && i.answerId && !i.reviewed).length;

  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0">
        <Link to="/teacher/exams/$examId/results" params={{ examId: data.exam.id }}>
          <ArrowLeft aria-hidden="true" /> Results for {data.exam.title}
        </Link>
      </Button>
      <PageHeader
        title={`Answers of ${data.student}`}
        description={`Submitted ${formatDate(data.attempt.submittedAt, true)} · ${data.attempt.score} / ${data.attempt.maxScore} (${data.attempt.percentage}%)`}
        actions={
          <>
            <StatusBadge status={data.attempt.needsReview ? "submitted" : "graded"} />
            {pending > 0 && (
              <Button type="button" variant="secondary" disabled={ai.isPending} onClick={() => ai.mutate()}>
                {ai.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Sparkles aria-hidden="true" />}
                {ai.isPending ? "Evaluating…" : `Suggest marks with AI (${pending})`}
              </Button>
            )}
          </>
        }
      />
      <ol className="space-y-4">
        {data.items.map((item) => (
          <li key={item.questionId} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span className="rounded-full bg-accent px-3 py-1 text-accent-foreground">Question {item.number}</span>
              <span className="rounded-full bg-muted px-3 py-1">{item.marks} marks</span>
              {item.isCorrect === true && (
                <span className="flex items-center gap-1 rounded-full bg-success px-3 py-1 text-success-foreground">
                  <CheckCircle2 aria-hidden="true" className="size-4" /> Correct
                </span>
              )}
              {item.isCorrect === false && (
                <span className="flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-destructive-foreground">
                  <XCircle aria-hidden="true" className="size-4" /> Incorrect
                </span>
              )}
              {item.type !== "descriptive" && <span className="ml-auto">{item.awarded ?? 0} marks awarded</span>}
            </div>
            <p className="mt-3 text-lg font-semibold">{item.text}</p>
            <dl className="mt-3 space-y-2">
              <div>
                <dt className="font-semibold">Student's answer</dt>
                <dd className="whitespace-pre-line rounded-xl bg-muted p-3 text-lg">{item.answer ? (item.type === "mcq" ? `${item.answer}. ${item.options.find((o) => o.key === item.answer)?.text ?? ""}` : item.answer) : "No answer"}</dd>
              </div>
              <div>
                <dt className="font-semibold">{item.type === "descriptive" ? "Model answer" : "Correct answer"}</dt>
                <dd className="text-muted-foreground">{item.type === "mcq" ? `${item.correct}. ${item.options.find((o) => o.key === item.correct)?.text ?? ""}` : item.correct || "—"}</dd>
              </div>
            </dl>
            {item.type === "descriptive" && item.answerId && item.answer.trim() && <ReviewForm key={`${item.answerId}-${item.aiSuggested}-${item.reviewed}`} item={item} answerId={item.answerId} onSaved={refresh} />}
            {item.type === "descriptive" && !item.answer.trim() && <p className="mt-3 font-semibold">Not answered: 0 marks.</p>}
          </li>
        ))}
      </ol>
    </>
  );
}

function ReviewForm({ item, answerId, onSaved }: { item: { marks: number; awarded: number | null; reviewed: boolean; aiSuggested: number | null; aiFeedback: string; teacherFeedback: string }; answerId: string; onSaved: () => Promise<void> }) {
  const save = useServerFn(saveReview);
  const [marks, setMarks] = useState<string>(String(item.reviewed ? (item.awarded ?? 0) : (item.aiSuggested ?? "")));
  const [feedback, setFeedback] = useState(item.reviewed ? item.teacherFeedback : item.teacherFeedback || item.aiFeedback);
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: (m: number) => save({ data: { answerId, marks: m, feedback } }),
    onSuccess: async (r) => {
      await onSaved();
      toast.success(r.needsReview ? "Marks saved" : "Marks saved. This attempt is fully marked.");
    },
    onError: (e) => toast.error(errorMessage(e, "The marks could not be saved.")),
  });
  const submit = () => {
    const m = Number(marks);
    if (marks === "" || Number.isNaN(m) || m < 0 || m > item.marks) {
      setError(`Enter marks between 0 and ${item.marks}`);
      return;
    }
    setError("");
    mutation.mutate(m);
  };
  return (
    <div className="mt-4 rounded-xl border border-border p-4">
      {item.aiSuggested !== null && (
        <p className="mb-3 rounded-lg bg-secondary p-3 text-secondary-foreground">
          <span className="font-bold">AI suggestion: {item.aiSuggested} of {item.marks} marks.</span> {item.aiFeedback} <span className="font-semibold">You decide the final mark.</span>
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
        <TextField label={`Marks (out of ${item.marks})`} type="number" inputMode="decimal" min={0} max={item.marks} step={0.5} value={marks} onChange={(e) => setMarks(e.target.value)} error={error} />
        <TextAreaField label="Feedback for the student" rows={2} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      </div>
      <Button type="button" className="mt-3" disabled={mutation.isPending} onClick={submit}>
        {mutation.isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
        {item.reviewed ? "Update marks" : "Save marks"}
      </Button>
      {item.reviewed && <span className="ml-3 font-semibold text-success">Reviewed</span>}
    </div>
  );
}
