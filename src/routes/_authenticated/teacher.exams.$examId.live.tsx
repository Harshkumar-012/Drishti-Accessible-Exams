import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Activity, ArrowLeft, Clock, TimerReset } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, errorMessage, PageHeader, StatCard } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { liveQuery } from "@/lib/teacher-queries";
import { grantExtension } from "@/lib/teacher.functions";
import { formatClock } from "@/lib/timer";

export const Route = createFileRoute("/_authenticated/teacher/exams/$examId/live")({
  head: () => ({ meta: [{ title: "Live progress – स्वरlekh" }, { name: "description", content: "Follow students while they take the exam." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(liveQuery(params.examId)),
  component: LivePage,
});

function LivePage() {
  const { examId } = Route.useParams();
  const { data } = useSuspenseQuery(liveQuery(examId));
  const queryClient = useQueryClient();
  const extend = useServerFn(grantExtension);
  const grant = useMutation({
    mutationFn: (v: { attemptId: string; minutes: number; student: string }) => extend({ data: { attemptId: v.attemptId, minutes: v.minutes } }),
    onSuccess: async (_, v) => {
      await queryClient.invalidateQueries({ queryKey: ["teacher", "live", examId] });
      toast.success(`${v.minutes} extra minutes given to ${v.student}`);
    },
    onError: (e) => toast.error(errorMessage(e, "Extra time could not be granted.")),
  });

  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0">
        <Link to="/teacher/exams/$examId" params={{ examId }}>
          <ArrowLeft aria-hidden="true" /> {data.exam.title}
        </Link>
      </Button>
      <PageHeader title="Live progress" description="Updates every 5 seconds. Only progress is shown: no camera, no screen recording, and assistive technology is never flagged." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Activity} label="Taking the exam now" value={data.live.length} tone="primary" />
        <StatCard icon={Clock} label="Submitted" value={data.submitted} tone="navy" />
        <StatCard icon={TimerReset} label="Questions in exam" value={data.totalQuestions} tone="success" />
      </div>
      <div className="mt-6">
        {!data.live.length ? (
          <EmptyState icon={Activity} title="Nobody is taking this exam right now" description="Students appear here the moment they start. This page keeps checking." />
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {data.live.map((a) => {
              const left = Math.max(0, Math.round((a.deadlineMs - data.serverNowMs) / 1000));
              const pct = data.totalQuestions ? Math.round((a.answered / data.totalQuestions) * 100) : 0;
              return (
                <li key={a.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-bold">{a.student}</h2>
                    <p className="rounded-xl bg-navy px-3 py-1 font-display text-lg font-extrabold tabular-nums text-navy-foreground">
                      <span className="sr-only">Time left: </span>
                      {formatClock(left)}
                      {a.paused && " · paused"}
                    </p>
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    On question {a.currentQuestion} · answered {a.answered} of {data.totalQuestions}
                    {a.extraTimePercent ? ` · ${a.extraTimePercent}% extra time` : ""}
                    {a.extensionMinutes ? ` · +${a.extensionMinutes} min granted` : ""}
                  </p>
                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`${a.student} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
                    <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{a.lastSeenSeconds < 40 ? "Connected" : `Last contact ${Math.round(a.lastSeenSeconds / 60)} min ago. Answers given so far are saved.`}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[5, 10, 15].map((m) => (
                      <Button key={m} type="button" variant="outline" size="sm" disabled={grant.isPending} onClick={() => grant.mutate({ attemptId: a.id, minutes: m, student: a.student })} aria-label={`Give ${a.student} ${m} extra minutes`}>
                        +{m} min
                      </Button>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </>
  );
}
