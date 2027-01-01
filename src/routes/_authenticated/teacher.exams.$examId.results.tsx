import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, BarChart3, Download, Megaphone } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { chartAxis, ChartFigure, chartTooltip } from "@/components/chart-figure";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, errorMessage, formatDate, PageHeader, StatCard, StatusBadge } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { downloadText, toCsv } from "@/lib/download";
import { examResultsQuery } from "@/lib/teacher-queries";
import { publishResults } from "@/lib/teacher.functions";

export const Route = createFileRoute("/_authenticated/teacher/exams/$examId/results")({
  head: () => ({ meta: [{ title: "Exam results – स्वरlekh" }, { name: "description", content: "Scores, reviews and reports for this exam." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(examResultsQuery(params.examId)),
  component: ResultsPage,
});

function ResultsPage() {
  const { examId } = Route.useParams();
  const { data } = useSuspenseQuery(examResultsQuery(examId));
  const queryClient = useQueryClient();
  const publish = useServerFn(publishResults);
  const toggle = useMutation({
    mutationFn: (published: boolean) => publish({ data: { id: examId, published } }),
    onSuccess: async (_, published) => {
      await queryClient.invalidateQueries({ queryKey: ["teacher"] });
      toast.success(published ? "Results published. Students were notified." : "Results withdrawn");
    },
    onError: (e) => toast.error(errorMessage(e, "Results could not be published.")),
  });

  const report = () => {
    const rows: (string | number | null)[][] = [
      ["Student", "Email", "Submitted", "Score", "Out of", "Percentage", "Status"],
      ...data.attempts.map((a) => [a.student, a.email, formatDate(a.submittedAt, true), a.score, a.maxScore, a.percentage, a.needsReview ? "Awaiting review" : "Marked"]),
      [],
      ["Question", "Topic", "Type", "Answered", "Correct", "Accuracy %"],
      ...data.questions.map((q) => [`Q${q.number}. ${q.text}`, q.topic, q.type, q.answered, q.correct, q.accuracy]),
    ];
    downloadText(`स्वरlekh-${data.exam.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-results.csv`, toCsv(rows), "text/csv;charset=utf-8");
  };

  const objective = data.questions.filter((q) => q.accuracy !== null);
  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0">
        <Link to="/teacher/exams/$examId" params={{ examId }}>
          <ArrowLeft aria-hidden="true" /> {data.exam.title}
        </Link>
      </Button>
      <PageHeader
        title="Results"
        description={data.exam.resultsPublished ? "Results are published. Students can see their marks." : data.exam.showResultInstantly || data.exam.mode === "practice" ? "Students see their marks as soon as they submit." : "Students cannot see marks until you publish the results."}
        actions={
          <>
            <Button type="button" variant="outline" disabled={!data.attempts.length} onClick={report}>
              <Download aria-hidden="true" /> Download report
            </Button>
            {data.exam.resultsPublished ? (
              <Button type="button" variant="outline" disabled={toggle.isPending} onClick={() => toggle.mutate(false)}>
                Withdraw results
              </Button>
            ) : (
              <Button type="button" disabled={toggle.isPending || !data.attempts.length} onClick={() => toggle.mutate(true)}>
                <Megaphone aria-hidden="true" /> Publish results
              </Button>
            )}
          </>
        }
      />
      {!data.attempts.length ? (
        <EmptyState icon={BarChart3} title="No submissions yet" description="Results appear here as students submit the exam." />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={BarChart3} label="Submissions" value={data.summary.attempts} tone="navy" />
            <StatCard icon={BarChart3} label="Average" value={`${data.summary.average}%`} tone="success" />
            <StatCard icon={BarChart3} label="Highest / lowest" value={`${data.summary.highest}% / ${data.summary.lowest}%`} tone="primary" />
            <StatCard icon={BarChart3} label="Waiting for review" value={data.summary.pendingReview} tone="warning" />
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <Table>
              <TableCaption className="sr-only">Student results</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Student</TableHead>
                  <TableHead scope="col">Submitted</TableHead>
                  <TableHead scope="col">Score</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.attempts.map((a) => (
                  <TableRow key={a.id} className="text-base">
                    <TableHead scope="row" className="text-foreground">
                      <span className="block font-semibold">{a.student}</span>
                      <span className="block text-sm font-normal text-muted-foreground">{a.email}</span>
                    </TableHead>
                    <TableCell>{formatDate(a.submittedAt, true)}</TableCell>
                    <TableCell className="font-semibold">
                      {a.score} / {a.maxScore} ({a.percentage}%)
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={a.needsReview ? "submitted" : "graded"} />
                    </TableCell>
                    <TableCell>
                      <Button asChild size="sm" variant={a.needsReview ? "default" : "outline"}>
                        <Link to="/teacher/review/$attemptId" params={{ attemptId: a.id }} aria-label={`${a.needsReview ? "Review" : "View"} answers of ${a.student}`}>
                          {a.needsReview ? "Review answers" : "View answers"}
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {objective.length > 0 && (
            <div className="mt-6">
              <ChartFigure title="Correct answers per question" summary="Share of students who answered each objective question correctly." columns={["Question", "Topic", "Correct", "Accuracy"]} rows={objective.map((q) => [`Q${q.number}. ${q.text}`, q.topic, `${q.correct} of ${data.summary.attempts}`, `${q.accuracy}%`])}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={objective.map((q) => ({ name: `Q${q.number}`, accuracy: q.accuracy }))} margin={{ top: 10, right: 12, bottom: 0, left: -16 }}>
                    <CartesianGrid stroke="var(--border)" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="name" {...chartAxis} />
                    <YAxis domain={[0, 100]} {...chartAxis} />
                    <Tooltip {...chartTooltip} formatter={(v) => [`${v}%`, "Correct"]} />
                    <Bar dataKey="accuracy" fill="var(--chart-1)" radius={[8, 8, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartFigure>
            </div>
          )}
        </>
      )}
    </>
  );
}
