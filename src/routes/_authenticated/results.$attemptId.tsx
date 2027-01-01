import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, CircleDashed, Download, Volume2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, PageHeader } from "@/components/ui-bits";
import { usePageSummary, useVoice } from "@/components/voice-provider";
import { guard, useMe } from "@/hooks/use-me";
import { downloadText } from "@/lib/download";
import { resultQuery } from "@/lib/queries";
import { gradeLabel } from "@/lib/scoring";
import { QUESTION_TYPE_LABEL } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/results/$attemptId")({
  head: () => ({ meta: [{ title: "Result – स्वरlekh" }, { name: "description", content: "Your detailed exam result." }, { name: "robots", content: "noindex" }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
  loader: async ({ context, params }) => {
    const result = await context.queryClient.ensureQueryData(resultQuery(params.attemptId));
    if (!result.ready) throw redirect({ to: "/attempt/$attemptId", params: { attemptId: params.attemptId } });
    return null;
  },
  component: ResultPage,
});

function ResultPage() {
  const { attemptId } = Route.useParams();
  const { data } = useSuspenseQuery(resultQuery(attemptId));
  const me = useMe();
  const { speak } = useVoice();
  if (!data.ready) return null;

  const answerText = (item: (typeof data.items)[number], value: string) => {
    if (!value) return "No answer";
    if (item.type === "mcq") return `${value}. ${item.options.find((o) => o.key === value)?.text ?? ""}`;
    if (item.type === "true_false") return value === "true" ? "True" : "False";
    return value.split("|")[0] ?? value;
  };
  const correctCount = data.items.filter((i) => i.isCorrect).length;
  const headline = data.visible
    ? `${data.exam.title}. You scored ${data.score} out of ${data.maxScore}, ${data.percentage} percent. ${gradeLabel(data.percentage ?? 0)}. ${correctCount} objective answers were correct.${data.needsReview ? " Some written answers are still being reviewed." : ""}`
    : `${data.exam.title}. You answered ${data.answered} of ${data.total} questions. Marks will be shown after your teacher publishes the result.`;
  const full =
    headline +
    " " +
    data.items
      .map((item, i) =>
        data.visible
          ? `Question ${i + 1}. ${item.text} Your answer: ${answerText(item, item.answer)}. ${item.isCorrect === true ? "Correct." : item.isCorrect === false ? `Incorrect. The correct answer is ${answerText(item, item.correct)}.` : item.type === "descriptive" ? (item.reviewed ? `Awarded ${item.awarded} of ${item.marks} marks. ${item.teacherFeedback}` : "Waiting for review.") : "Not answered."}`
          : `Question ${i + 1}. ${item.text} Your answer: ${answerText(item, item.answer)}.`,
      )
      .join(" ");
  usePageSummary(`${headline} Press the Read full result button to hear every question.`);

  const report = () => {
    const lines = [
      "स्वरlekh – AI Accessible Exam Portal",
      "RESULT REPORT",
      "",
      `Student: ${me.profile.full_name}`,
      `Exam: ${data.exam.title} (${data.exam.subject})`,
      `Submitted: ${formatDate(data.submittedAt, true)}`,
      data.visible ? `Score: ${data.score} / ${data.maxScore} (${data.percentage}%) – ${gradeLabel(data.percentage ?? 0)}` : "Score: not published yet",
      data.needsReview ? "Note: written answers are still being reviewed." : "",
      "",
      ...data.items.flatMap((item, i) => [
        `Question ${i + 1} [${QUESTION_TYPE_LABEL[item.type] ?? item.type}, ${item.marks} marks, ${item.topic}]`,
        item.text,
        `Your answer: ${answerText(item, item.answer)}`,
        ...(data.visible ? [item.type === "descriptive" ? `Marks: ${item.reviewed ? item.awarded : "pending review"}` : `Result: ${item.isCorrect === true ? "Correct" : item.isCorrect === false ? "Incorrect" : "Not answered"} (${item.awarded ?? 0} marks)`, item.correct && item.type !== "descriptive" ? `Correct answer: ${answerText(item, item.correct)}` : "", item.teacherFeedback ? `Teacher feedback: ${item.teacherFeedback}` : ""].filter(Boolean) : []),
        "",
      ]),
    ];
    downloadText(`स्वरlekh-result-${data.exam.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`, lines.join("\n"));
  };

  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0">
        <Link to="/results">
          <ArrowLeft aria-hidden="true" /> All results
        </Link>
      </Button>
      <PageHeader
        eyebrow={`${data.exam.subject} · ${data.exam.mode === "practice" ? "practice set" : "exam"}`}
        title={data.exam.title}
        description={`Submitted ${formatDate(data.submittedAt, true)}`}
        actions={
          <>
            <Button type="button" onClick={() => void speak(full, { force: true })}>
              <Volume2 aria-hidden="true" /> Read full result
            </Button>
            <Button type="button" variant="outline" onClick={report}>
              <Download aria-hidden="true" /> Download report
            </Button>
          </>
        }
      />
      <section aria-label="Score" className="rounded-3xl bg-hero p-6 text-navy-foreground sm:p-8">
        {data.visible ? (
          <div className="flex flex-wrap items-end gap-x-10 gap-y-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest">Score</p>
              <p className="font-display text-5xl font-extrabold">
                {data.score}
                <span className="text-2xl font-bold"> / {data.maxScore}</span>
              </p>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-widest">Percentage</p>
              <p className="font-display text-5xl font-extrabold">{data.percentage}%</p>
            </div>
            <p className="text-xl font-semibold">
              {gradeLabel(data.percentage ?? 0)}
              {data.needsReview && " · written answers under review"}
            </p>
          </div>
        ) : (
          <p className="text-xl font-semibold">Marks will appear here after your teacher publishes the result. You answered {data.answered} of {data.total} questions.</p>
        )}
      </section>

      <h2 className="mb-4 mt-8 text-2xl font-bold">Question by question</h2>
      <ol className="space-y-4">
        {data.items.map((item, i) => (
          <li key={item.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span className="rounded-full bg-muted px-3 py-1">Question {i + 1}</span>
              <span className="rounded-full bg-muted px-3 py-1">{item.topic}</span>
              {data.visible && item.isCorrect === true && (
                <span className="flex items-center gap-1 rounded-full bg-success px-3 py-1 text-success-foreground">
                  <CheckCircle2 aria-hidden="true" className="size-4" /> Correct
                </span>
              )}
              {data.visible && item.isCorrect === false && (
                <span className="flex items-center gap-1 rounded-full bg-destructive px-3 py-1 text-destructive-foreground">
                  <XCircle aria-hidden="true" className="size-4" /> Incorrect
                </span>
              )}
              {data.visible && item.type === "descriptive" && !item.reviewed && (
                <span className="flex items-center gap-1 rounded-full bg-warning px-3 py-1 text-warning-foreground">
                  <CircleDashed aria-hidden="true" className="size-4" /> Under review
                </span>
              )}
              {data.visible && (
                <span className="ml-auto">
                  {item.awarded ?? "—"} / {item.marks} marks
                </span>
              )}
            </div>
            <p className="mt-3 text-lg font-semibold">{item.text}</p>
            <dl className="mt-3 grid gap-2 text-base">
              <div>
                <dt className="inline font-semibold">Your answer: </dt>
                <dd className="inline whitespace-pre-line">{answerText(item, item.answer)}</dd>
              </div>
              {data.visible && item.type !== "descriptive" && item.correct && (
                <div>
                  <dt className="inline font-semibold">Correct answer: </dt>
                  <dd className="inline">{answerText(item, item.correct)}</dd>
                </div>
              )}
              {data.visible && item.explanation && item.type !== "descriptive" && (
                <div>
                  <dt className="inline font-semibold">Why: </dt>
                  <dd className="inline text-muted-foreground">{item.explanation}</dd>
                </div>
              )}
              {data.visible && item.teacherFeedback && (
                <div>
                  <dt className="inline font-semibold">Teacher feedback: </dt>
                  <dd className="inline">{item.teacherFeedback}</dd>
                </div>
              )}
            </dl>
          </li>
        ))}
      </ol>
    </>
  );
}
