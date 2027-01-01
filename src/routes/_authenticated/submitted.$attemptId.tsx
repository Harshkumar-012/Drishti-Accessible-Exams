import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { CheckCircle2, LayoutDashboard, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, PageHeader } from "@/components/ui-bits";
import { usePageSummary } from "@/components/voice-provider";
import { guard } from "@/hooks/use-me";
import { resultQuery } from "@/lib/queries";
import { gradeLabel } from "@/lib/scoring";

export const Route = createFileRoute("/_authenticated/submitted/$attemptId")({
  head: () => ({ meta: [{ title: "Exam submitted – स्वरlekh" }, { name: "description", content: "Your exam was submitted." }, { name: "robots", content: "noindex" }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
  loader: async ({ context, params }) => {
    await context.queryClient.invalidateQueries({ queryKey: ["student"] });
    const result = await context.queryClient.ensureQueryData(resultQuery(params.attemptId));
    if (!result.ready) throw redirect({ to: "/attempt/$attemptId", params: { attemptId: params.attemptId } });
    return null;
  },
  component: SubmittedPage,
});

function SubmittedPage() {
  const { attemptId } = Route.useParams();
  const { data } = useSuspenseQuery(resultQuery(attemptId));
  if (!data.ready) return null;
  const scoreLine = data.visible
    ? `You scored ${data.score} out of ${data.maxScore}, which is ${data.percentage} percent. ${gradeLabel(data.percentage ?? 0)}.${data.needsReview ? " Written answers are still waiting for your teacher, so this score may rise." : ""}`
    : "Your result will be announced after your teacher reviews the answers. You will receive a notification.";
  usePageSummary(`Submission confirmed. ${data.exam.title} was submitted. You answered ${data.answered} of ${data.total} questions. ${scoreLine} Say open results to hear the details, or open dashboard to go back.`);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Submission confirmed" title="Your exam was submitted" description={data.exam.title} />
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <CheckCircle2 aria-hidden="true" className="size-14 text-success" />
        <p className="mt-4 text-xl font-semibold">All of your saved answers were recorded.</p>
        <dl className="mt-5 grid grid-cols-2 gap-4">
          <div>
            <dt className="text-sm font-medium text-muted-foreground">Questions answered</dt>
            <dd className="font-display text-2xl font-extrabold">
              {data.answered} of {data.total}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-medium text-muted-foreground">Submitted</dt>
            <dd className="text-lg font-semibold">{formatDate(data.submittedAt, true)}</dd>
          </div>
          {data.visible && (
            <>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Score</dt>
                <dd className="font-display text-2xl font-extrabold">
                  {data.score} / {data.maxScore}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-muted-foreground">Percentage</dt>
                <dd className="font-display text-2xl font-extrabold">{data.percentage}%</dd>
              </div>
            </>
          )}
        </dl>
        <p role="status" className="mt-5 rounded-xl bg-muted p-4 text-lg">
          {scoreLine}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/results/$attemptId" params={{ attemptId }}>
              <Trophy aria-hidden="true" /> {data.visible ? "View detailed result" : "View submission"}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/dashboard">
              <LayoutDashboard aria-hidden="true" /> Back to dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
