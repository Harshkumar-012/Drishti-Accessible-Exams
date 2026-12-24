import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download, GraduationCap } from "lucide-react";
import { useState } from "react";
import { PerformanceCharts } from "@/components/performance-charts";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, formatDate, LoadingBlock, PageHeader } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { downloadText, toCsv } from "@/lib/download";
import { studentsQuery } from "@/lib/teacher-queries";
import { getStudentDetail } from "@/lib/teacher.functions";

export const Route = createFileRoute("/_authenticated/teacher/students")({
  head: () => ({ meta: [{ title: "Student performance – DRISHTI" }, { name: "description", content: "How each student is doing across your exams." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentsQuery),
  component: StudentsPage,
});

function StudentsPage() {
  const { data } = useSuspenseQuery(studentsQuery);
  const [open, setOpen] = useState<string | null>(null);
  const detail = useServerFn(getStudentDetail);
  const { data: one, isLoading } = useQuery({ queryKey: ["teacher", "student", open], queryFn: () => detail({ data: { id: open ?? "" } }), enabled: !!open });

  const report = () =>
    downloadText("drishti-student-performance.csv", toCsv([["Student", "Email", "Class", "Extra time %", "Exams", "Average %", "Best %", "Last exam"], ...data.students.map((s) => [s.name, s.email, s.grade, s.extraTimePercent, s.attempts, s.average, s.best, formatDate(s.lastAt)])]), "text/csv;charset=utf-8");

  return (
    <>
      <PageHeader
        title="Student performance"
        description="Students who have taken your exams, best average first."
        actions={
          <Button type="button" variant="outline" disabled={!data.students.length} onClick={report}>
            <Download aria-hidden="true" /> Download report
          </Button>
        }
      />
      {!data.students.length ? (
        <EmptyState icon={GraduationCap} title="No results yet" description="Students appear here after they submit one of your exams." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <Table>
            <TableCaption className="sr-only">Student performance</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Student</TableHead>
                <TableHead scope="col">Exams</TableHead>
                <TableHead scope="col">Average</TableHead>
                <TableHead scope="col">Best</TableHead>
                <TableHead scope="col">Last exam</TableHead>
                <TableHead scope="col">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.students.map((s) => (
                <TableRow key={s.id} className="text-base">
                  <TableHead scope="row" className="text-foreground">
                    <span className="block font-semibold">{s.name}</span>
                    <span className="block text-sm font-normal text-muted-foreground">
                      {s.grade || s.email}
                      {s.extraTimePercent ? ` · ${s.extraTimePercent}% extra time` : ""}
                    </span>
                  </TableHead>
                  <TableCell>{s.attempts}</TableCell>
                  <TableCell className="font-display text-lg font-extrabold text-primary">{s.average}%</TableCell>
                  <TableCell>{s.best}%</TableCell>
                  <TableCell>{formatDate(s.lastAt)}</TableCell>
                  <TableCell>
                    <Button type="button" variant="outline" size="sm" onClick={() => setOpen(s.id)} aria-label={`Performance details for ${s.name}`}>
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">{one?.name ?? "Student"}</DialogTitle>
            <DialogDescription>Performance across your exams, including weak topics.</DialogDescription>
          </DialogHeader>
          {isLoading || !one ? (
            <LoadingBlock label="Loading performance" />
          ) : one.analytics.completed ? (
            <>
              {one.analytics.weakTopics.length > 0 && (
                <p className="rounded-xl bg-muted p-3">
                  <span className="font-bold">Weak topics: </span>
                  {one.analytics.weakTopics.map((t) => `${t.topic} (${t.accuracy}%)`).join(", ")}
                </p>
              )}
              <PerformanceCharts analytics={one.analytics} />
            </>
          ) : (
            <p className="text-muted-foreground">No marked attempts yet.</p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
