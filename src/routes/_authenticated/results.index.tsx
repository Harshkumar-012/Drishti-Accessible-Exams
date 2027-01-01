import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardList, Loader2, Medal, Percent, Sparkles, Trophy, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { PerformanceCharts } from "@/components/performance-charts";
import { Button } from "@/components/ui/button";
import { EmptyState, errorMessage, formatDate, PageHeader, StatCard, StatusBadge } from "@/components/ui-bits";
import { usePageSummary, useVoice } from "@/components/voice-provider";
import { guard } from "@/hooks/use-me";
import { historyQuery } from "@/lib/queries";
import { getRecommendations } from "@/lib/student.functions";

export const Route = createFileRoute("/_authenticated/results/")({
  head: () => ({ meta: [{ title: "Results – स्वरlekh" }, { name: "description", content: "Your results, performance charts and study advice." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
  loader: ({ context }) => context.queryClient.ensureQueryData(historyQuery),
  component: ResultsPage,
});

function ResultsPage() {
  const { data } = useSuspenseQuery(historyQuery);
  const { speak } = useVoice();
  const recommend = useServerFn(getRecommendations);
  const a = data.analytics;
  const latest = data.attempts.slice(0, 4);

  const advice = useMutation({
    mutationFn: () => recommend(),
    onSuccess: (r) => void speak(`${r.summary} ${r.recommendations.map((x) => `${x.topic}: ${x.advice} ${x.practice}`).join(" ")}`),
    onError: (e) => {
      const message = errorMessage(e, "Study advice is not available right now.");
      toast.error(message);
      void speak(message);
    },
  });

  const summary = a.completed
    ? `Results. You have ${a.completed} marked ${a.completed === 1 ? "exam" : "exams"}. Average ${a.average} percent, best ${a.best} percent. ${a.subjects.map((s) => `${s.subject}: ${s.average} percent`).join(". ")}. ${
        a.weakTopics.length ? `Topics to practise: ${a.weakTopics.slice(0, 4).map((t) => t.topic).join(", ")}.` : "No weak topics found."
      } ${latest[0] ? `Your latest result is ${latest[0].title}${latest[0].percentage !== null ? `, ${latest[0].percentage} percent` : ", not published yet"}.` : ""}`
    : "Results. You have no marked exams yet. Complete an exam or a practice set to see your results here.";
  usePageSummary(summary);

  return (
    <>
      <PageHeader
        title="Results"
        description="Your marks, how you are doing in each subject, and what to practise next."
        actions={
          <Button type="button" variant="outline" onClick={() => void speak(summary, { force: true })}>
            <Volume2 aria-hidden="true" /> Read my results
          </Button>
        }
      />
      {!data.attempts.length ? (
        <EmptyState
          icon={Trophy}
          title="No results yet"
          description="After you submit an exam or a practice set, your marks and progress appear here."
          action={
            <Button asChild>
              <Link to="/exams">Go to exams</Link>
            </Button>
          }
        />
      ) : (
        <>
          <section aria-label="Summary" className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={ClipboardList} label="Marked exams" value={a.completed} tone="navy" />
            <StatCard icon={Percent} label="Average score" value={a.completed ? `${a.average}%` : "—"} tone="success" />
            <StatCard icon={Medal} label="Best score" value={a.completed ? `${a.best}%` : "—"} tone="warning" />
          </section>

          <section aria-labelledby="latest-heading" className="mt-8">
            <h2 id="latest-heading" className="mb-4 text-2xl font-bold">
              Latest results
            </h2>
            <ul className="grid gap-3 lg:grid-cols-2">
              {latest.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-soft">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-lg font-bold">{r.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {r.subject} · {formatDate(r.submittedAt)}
                    </p>
                  </div>
                  {r.visible ? <p className="font-display text-2xl font-extrabold text-primary">{r.percentage}%</p> : <StatusBadge status="pending" label="Not published" />}
                  <Button asChild variant="outline">
                    <Link to="/results/$attemptId" params={{ attemptId: r.id }} aria-label={`Details for ${r.title}`}>
                      Details
                    </Link>
                  </Button>
                </li>
              ))}
            </ul>
            <Button asChild variant="link" className="mt-2 px-0">
              <Link to="/history">See full exam history</Link>
            </Button>
          </section>

          {a.completed > 0 && (
            <section aria-labelledby="charts-heading" className="mt-8">
              <h2 id="charts-heading" className="mb-4 text-2xl font-bold">
                Performance
              </h2>
              <PerformanceCharts analytics={a} />
            </section>
          )}

          <section aria-labelledby="advice-heading" className="mt-8 rounded-3xl border border-border bg-card p-6 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 id="advice-heading" className="text-2xl font-bold">
                  Personal study advice
                </h2>
                <p className="mt-1 text-muted-foreground">AI looks at your weakest topics and suggests how to practise them without relying on sight.</p>
              </div>
              <Button type="button" disabled={advice.isPending} onClick={() => advice.mutate()}>
                {advice.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Sparkles aria-hidden="true" />}
                {advice.isPending ? "Preparing advice…" : advice.data ? "Refresh advice" : "Get study advice"}
              </Button>
            </div>
            {a.weakTopics.length > 0 && (
              <ul aria-label="Weak topics" className="mt-4 flex flex-wrap gap-2">
                {a.weakTopics.map((t) => (
                  <li key={`${t.subject}-${t.topic}`} className="rounded-full bg-accent px-4 py-1.5 font-semibold text-accent-foreground">
                    {t.topic} ({t.subject}) · {t.accuracy}%
                  </li>
                ))}
              </ul>
            )}
            {advice.data && (
              <div role="status" className="mt-5">
                <p className="text-lg">{advice.data.summary}</p>
                <ol className="mt-4 grid gap-3 md:grid-cols-2">
                  {advice.data.recommendations.map((r) => (
                    <li key={r.topic} className="rounded-2xl bg-muted p-4">
                      <h3 className="text-lg font-bold">{r.topic}</h3>
                      <p className="mt-1">{r.advice}</p>
                      <p className="mt-2 font-semibold text-primary">Try this: {r.practice}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
