import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { History } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, formatDate, PageHeader, StatusBadge } from "@/components/ui-bits";
import { usePageSummary } from "@/components/voice-provider";
import { guard } from "@/hooks/use-me";
import { historyQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/history")({
  head: () => ({ meta: [{ title: "Exam history – स्वरlekh" }, { name: "description", content: "Every exam and practice set you have submitted." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
  loader: ({ context }) => context.queryClient.ensureQueryData(historyQuery),
  component: HistoryPage,
});

function HistoryPage() {
  const { data } = useSuspenseQuery(historyQuery);
  usePageSummary(
    data.attempts.length
      ? `Exam history. ${data.attempts.length} submissions. ${data.attempts.slice(0, 6).map((a) => `${a.title}, ${formatDate(a.submittedAt)}, ${a.visible && a.percentage !== null ? `${a.percentage} percent` : "result not published"}`).join(". ")}.`
      : "Exam history. You have not submitted any exams yet.",
  );
  return (
    <>
      <PageHeader title="Exam history" description="Every exam and practice set you have submitted, newest first." />
      {!data.attempts.length ? (
        <EmptyState icon={History} title="Nothing here yet" description="Your submitted exams and practice sets will be listed here." action={<Button asChild><Link to="/exams">Go to exams</Link></Button>} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <Table>
            <TableCaption className="sr-only">Submitted exams and practice sets</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Exam</TableHead>
                <TableHead scope="col">Subject</TableHead>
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
                  <TableHead scope="row" className="font-semibold text-foreground">
                    {a.title}
                    {a.mode === "practice" && <span className="ml-2 text-sm font-medium text-muted-foreground">(practice)</span>}
                  </TableHead>
                  <TableCell>{a.subject}</TableCell>
                  <TableCell>{formatDate(a.submittedAt, true)}</TableCell>
                  <TableCell className="font-semibold">{a.visible && a.percentage !== null ? `${a.score} / ${a.maxScore} (${a.percentage}%)` : "Not published"}</TableCell>
                  <TableCell>
                    <StatusBadge status={a.needsReview ? "submitted" : a.visible ? "graded" : "pending"} label={a.needsReview ? "Under review" : a.visible ? "Marked" : "Awaiting result"} />
                  </TableCell>
                  <TableCell>
                    <Button asChild variant="outline" size="sm">
                      <Link to="/results/$attemptId" params={{ attemptId: a.id }} aria-label={`Details for ${a.title}`}>
                        Details
                      </Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );
}
