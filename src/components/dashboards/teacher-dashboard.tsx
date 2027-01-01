import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Activity, ClipboardCheck, ClipboardList, FilePlus2, Percent, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { chartAxis, ChartFigure, chartTooltip } from "@/components/chart-figure";
import { Button } from "@/components/ui/button";
import { EmptyState, formatDate, PageHeader, StatCard, StatusBadge } from "@/components/ui-bits";
import { useMe } from "@/hooks/use-me";
import { teacherDashboardQuery } from "@/lib/teacher-queries";

export function TeacherDashboard() {
  const me = useMe();
  const { data } = useSuspenseQuery(teacherDashboardQuery);
  const t = data.totals;

  return (
    <>
      <PageHeader
        eyebrow="स्वरlekh | Teacher Dashboard"
        title={`Welcome, ${me.profile.full_name.replace(/^Prof\.\s*/, "").split(" ")[0] || "teacher"}`}
        description="Create exams, follow live progress and review answers."
        actions={
          <Button asChild>
            <Link to="/teacher/exams/new">
              <FilePlus2 aria-hidden="true" /> Create exam
            </Link>
          </Button>
        }
      />

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Exams"
          value={t.exams}
          hint={`${t.published} published`}
          tone="primary"
        />

        <StatCard
          icon={Activity}
          label="Taking an exam now"
          value={t.live}
          tone="navy"
        />

        <StatCard
          icon={ClipboardCheck}
          label="Waiting for review"
          value={t.pendingReview}
          tone="warning"
        />

        <StatCard
          icon={Percent}
          label="Average score"
          value={t.attempts ? `${t.average}%` : "—"}
          hint={`${t.attempts} attempts`}
          tone="success"
        />
      </section>

      {!data.exams.length ? (
        <div className="mt-8">
          <EmptyState
            icon={ClipboardList}
            title="Create your first exam"
            description="Add questions yourself, generate them with AI, or upload a question paper."
            action={
              <Button asChild>
                <Link to="/teacher/exams/new">Create exam</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid gap-6 xl:grid-cols-[1.3fr_1fr]">
          <section
            aria-labelledby="exams-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-soft"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 id="exams-heading" className="text-xl font-bold">
                Your exams
              </h2>

              <Button asChild variant="link">
                <Link to="/teacher/exams">Manage all</Link>
              </Button>
            </div>

            <ul className="divide-y divide-border">
              {data.exams.slice(0, 6).map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <Link
                      to="/teacher/exams/$examId"
                      params={{ examId: e.id }}
                      className="text-lg font-bold underline-offset-4 hover:underline"
                    >
                      {e.title}
                    </Link>

                    <p className="text-sm text-muted-foreground">
                      {e.subject} · {e.questions} questions · {e.attempts} attempts
                      {e.average !== null ? ` · average ${e.average}%` : ""}
                    </p>
                  </div>

                  <StatusBadge status={e.status} />

                  {e.live > 0 && (
                    <Button asChild size="sm" variant="outline">
                      <Link
                        to="/teacher/exams/$examId/live"
                        params={{ examId: e.id }}
                      >
                        {e.live} live
                      </Link>
                    </Button>
                  )}

                  {e.pendingReview > 0 && (
                    <Button asChild size="sm">
                      <Link
                        to="/teacher/exams/$examId/results"
                        params={{ examId: e.id }}
                      >
                        Review {e.pendingReview}
                      </Link>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <div className="space-y-6">
            {data.bySubject.length > 0 && (
              <ChartFigure
                title="Average score by subject"
                summary="Across all marked attempts on your exams."
                columns={["Subject", "Attempts", "Average"]}
                rows={data.bySubject.map((s) => [
                  s.subject,
                  s.attempts,
                  `${s.average}%`,
                ])}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.bySubject}
                    margin={{ top: 10, right: 12, bottom: 0, left: -16 }}
                  >
                    <CartesianGrid
                      stroke="var(--border)"
                      strokeDasharray="4 4"
                      vertical={false}
                    />

                    <XAxis dataKey="subject" {...chartAxis} />
                    <YAxis domain={[0, 100]} {...chartAxis} />

                    <Tooltip
                      {...chartTooltip}
                      formatter={(v) => [`${v}%`, "Average"]}
                    />

                    <Bar
                      dataKey="average"
                      fill="var(--chart-1)"
                      radius={[8, 8, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartFigure>
            )}

            <section
              aria-labelledby="recent-heading"
              className="rounded-2xl border border-border bg-card p-5 shadow-soft"
            >
              <h2
                id="recent-heading"
                className="flex items-center gap-2 text-xl font-bold"
              >
                <Users aria-hidden="true" className="size-5" />
                Recent attempts
              </h2>

              {!data.recent.length ? (
                <p className="mt-3 text-muted-foreground">
                  No student has started one of your exams yet.
                </p>
              ) : (
                <ul className="mt-2 divide-y divide-border">
                  {data.recent.map((r) => (
                    <li
                      key={r.id}
                      className="flex flex-wrap items-center gap-2 py-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{r.student}</p>

                        <p className="text-sm text-muted-foreground">
                          {r.exam} · {formatDate(r.at, true)}
                        </p>
                      </div>

                      {r.status === "in_progress" ? (
                        <StatusBadge status="in_progress" />
                      ) : r.needsReview ? (
                        <StatusBadge status="submitted" />
                      ) : (
                        <span className="font-display text-lg font-extrabold text-primary">
                          {r.percentage}%
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}