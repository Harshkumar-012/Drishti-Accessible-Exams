import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Activity, ClipboardList, GraduationCap, MessageSquareWarning, Presentation, UserCheck } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { chartAxis, ChartFigure, chartTooltip } from "@/components/chart-figure";
import { Button } from "@/components/ui/button";
import { errorMessage, formatDate, PageHeader, StatCard } from "@/components/ui-bits";
import { approveTeacher } from "@/lib/admin.functions";
import { adminDashboardQuery } from "@/lib/teacher-queries";

const PIE = ["var(--chart-5)", "var(--chart-1)", "var(--chart-2)"];

export function AdminDashboard() {
  const { data } = useSuspenseQuery(adminDashboardQuery);
  const queryClient = useQueryClient();
  const approve = useServerFn(approveTeacher);
  const mutation = useMutation({
    mutationFn: (v: { id: string; name: string }) => approve({ data: { id: v.id, approve: true } }),
    onSuccess: async (_, v) => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success(`${v.name} can now create exams`);
    },
    onError: (e) => toast.error(errorMessage(e, "The teacher could not be approved.")),
  });
  const t = data.totals;

  return (
    <>
      <PageHeader
  eyebrow="Administrator dashboard"
  title="Platform overview"
  description="Accounts, examinations and activity across स्वरlekh."
/>
      <section aria-label="Totals" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={GraduationCap} label="Students" value={t.students} hint={t.suspended ? `${t.suspended} suspended accounts` : "All accounts active"} tone="primary" />
        <StatCard icon={Presentation} label="Teachers" value={t.teachers} hint={`${t.pendingTeachers} awaiting approval`} tone="navy" />
        <StatCard icon={ClipboardList} label="Examinations" value={t.exams} hint={`${t.published} published`} tone="success" />
        <StatCard icon={Activity} label="Exam attempts" value={t.attempts} hint={`${t.live} in progress now`} tone="primary" />
        <StatCard icon={MessageSquareWarning} label="Open feedback" value={t.openFeedback} tone="warning" />
        <StatCard icon={UserCheck} label="Teacher approvals waiting" value={t.pendingTeachers} tone="warning" />
      </section>

      {data.pending.length > 0 && (
        <section aria-labelledby="pending-heading" className="mt-8 rounded-2xl border-2 border-warning bg-card p-5">
          <h2 id="pending-heading" className="text-xl font-bold">
            Teachers waiting for approval
          </h2>
          <ul className="mt-3 divide-y divide-border">
            {data.pending.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold">{p.full_name || p.email}</p>
                  <p className="text-sm text-muted-foreground">
                    {p.email}
                    {p.institution ? ` · ${p.institution}` : ""}
                    {p.subject ? ` · ${p.subject}` : ""} · registered {formatDate(p.created_at)}
                  </p>
                </div>
                <Button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate({ id: p.id, name: p.full_name || p.email })} aria-label={`Approve ${p.full_name || p.email}`}>
                  <UserCheck aria-hidden="true" /> Approve
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <ChartFigure title="Exam attempts in the last 14 days" summary="Number of exams started each day." columns={["Day", "Attempts"]} rows={data.days.map((d) => [d.day, d.attempts])}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.days} margin={{ top: 10, right: 12, bottom: 0, left: -20 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="day" {...chartAxis} />
              <YAxis allowDecimals={false} {...chartAxis} />
              <Tooltip {...chartTooltip} />
              <Line type="monotone" dataKey="attempts" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 4, fill: "var(--chart-1)" }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartFigure>
        <ChartFigure title="Average score by subject" summary="Across every marked attempt on the platform." columns={["Subject", "Attempts", "Average"]} rows={data.subjects.map((s) => [s.subject, s.attempts, `${s.average}%`])}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.subjects} margin={{ top: 10, right: 12, bottom: 0, left: -16 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="subject" {...chartAxis} />
              <YAxis domain={[0, 100]} {...chartAxis} />
              <Tooltip {...chartTooltip} formatter={(v) => [`${v}%`, "Average"]} />
              <Bar dataKey="average" fill="var(--chart-2)" radius={[8, 8, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </ChartFigure>
        <ChartFigure title="Examinations by status" summary="Draft, published and closed examinations." columns={["Status", "Examinations"]} rows={data.statusCounts.map((s) => [s.status, s.count])}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data.statusCounts} dataKey="count" nameKey="status" innerRadius={55} outerRadius={95} paddingAngle={3} isAnimationActive={false} label={(p: { status: string; count: number }) => `${p.status}: ${p.count}`}>
                {data.statusCounts.map((s, i) => (
                  <Cell key={s.status} fill={PIE[i % PIE.length] ?? "var(--chart-1)"} stroke="var(--card)" />
                ))}
              </Pie>
              <Tooltip {...chartTooltip} />
            </PieChart>
          </ResponsiveContainer>
        </ChartFigure>
        <section aria-labelledby="activity-heading" className="rounded-2xl border border-border bg-card p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <h2 id="activity-heading" className="text-lg font-bold">
              Recent activity
            </h2>
            <Button asChild variant="link">
              <Link to="/admin/activity">Full activity log</Link>
            </Button>
          </div>
          <ul className="mt-2 divide-y divide-border">
            {data.logs.map((l) => (
              <li key={l.id} className="py-2.5">
                <p className="font-semibold">
                  {l.actor_label} <span className="font-mono text-sm font-normal text-primary">{l.action}</span>
                </p>
                <p className="text-sm text-muted-foreground">{formatDate(l.created_at, true)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
