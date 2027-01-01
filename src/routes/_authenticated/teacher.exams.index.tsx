import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, BarChart3, ClipboardList, FilePlus2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, formatDate, PageHeader, StatusBadge } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { teacherDashboardQuery } from "@/lib/teacher-queries";

export const Route = createFileRoute("/_authenticated/teacher/exams/")({
  head: () => ({ meta: [{ title: "My exams – स्वरlekh" }, { name: "description", content: "Create, schedule and manage your exams." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
  loader: ({ context }) => context.queryClient.ensureQueryData(teacherDashboardQuery),
  component: TeacherExams,
});

function TeacherExams() {
  const { data } = useSuspenseQuery(teacherDashboardQuery);
  return (
    <>
      <PageHeader
        title="My exams"
        description="Open an exam to edit its questions, assign students, watch it live or review results."
        actions={
          <Button asChild>
            <Link to="/teacher/exams/new">
              <FilePlus2 aria-hidden="true" /> Create exam
            </Link>
          </Button>
        }
      />
      {!data.exams.length ? (
        <EmptyState icon={ClipboardList} title="No exams yet" description="Create an exam, then add questions by hand, with AI, or from an uploaded question paper." action={<Button asChild><Link to="/teacher/exams/new">Create exam</Link></Button>} />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {data.exams.map((e) => (
            <li key={e.id} className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={e.mode} label={e.mode === "practice" ? "Practice" : "Exam"} />
                <StatusBadge status={e.status} />
                {e.resultsPublished && <StatusBadge status="graded" label="Results published" />}
                <span className="ml-auto text-sm text-muted-foreground">Created {formatDate(e.createdAt)}</span>
              </div>
              <div>
                <h2 className="text-xl font-bold">{e.title}</h2>
                <p className="text-muted-foreground">
                  {e.subject} · {e.durationMinutes} minutes · {e.questions} questions
                </p>
              </div>
              <dl className="grid grid-cols-4 gap-2 text-center">
                {[
                  ["Attempts", e.attempts], ["Live now", e.live], ["To review", e.pendingReview], ["Average", e.average !== null ? `${e.average}%` : "—"],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-muted px-2 py-2">
                    <dt className="text-xs font-semibold text-muted-foreground">{k}</dt>
                    <dd className="font-display text-xl font-extrabold">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-auto flex flex-wrap gap-2">
                <Button asChild>
                  <Link to="/teacher/exams/$examId" params={{ examId: e.id }} aria-label={`Manage ${e.title}`}>
                    <Pencil aria-hidden="true" /> Manage
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/teacher/exams/$examId/live" params={{ examId: e.id }} aria-label={`Live progress for ${e.title}`}>
                    <Activity aria-hidden="true" /> Live
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/teacher/exams/$examId/results" params={{ examId: e.id }} aria-label={`Results for ${e.title}`}>
                    <BarChart3 aria-hidden="true" /> Results
                  </Link>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
