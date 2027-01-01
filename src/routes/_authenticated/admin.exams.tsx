import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ClipboardList } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, errorMessage, formatDate, PageHeader, StatusBadge } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { adminExamsQuery } from "@/lib/teacher-queries";
import { setExamStatus } from "@/lib/teacher.functions";

export const Route = createFileRoute("/_authenticated/admin/exams")({
  head: () => ({ meta: [{ title: "Examination management – स्वरlekh" }, { name: "description", content: "Every examination on the platform." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminExamsQuery),
  component: AdminExams,
});

function AdminExams() {
  const { data } = useSuspenseQuery(adminExamsQuery);
  const queryClient = useQueryClient();
  const setStatus = useServerFn(setExamStatus);
  const status = useMutation({
    mutationFn: (v: { id: string; status: "published" | "closed" }) => setStatus({ data: v }),
    onSuccess: async (_, v) => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      await queryClient.invalidateQueries({ queryKey: ["teacher"] });
      toast.success(v.status === "closed" ? "Examination closed" : "Examination published");
    },
    onError: (e) => toast.error(errorMessage(e, "The status could not be changed.")),
  });
  return (
    <>
      <PageHeader title="Examination management" description="Every examination from every teacher. Open one to edit it, watch it live or see its results." />
      {!data.length ? (
        <EmptyState icon={ClipboardList} title="No examinations yet" description="Examinations appear here when teachers create them." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <Table>
            <TableCaption className="sr-only">Examinations</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Examination</TableHead>
                <TableHead scope="col">Teacher</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col">Questions</TableHead>
                <TableHead scope="col">Attempts</TableHead>
                <TableHead scope="col">Average</TableHead>
                <TableHead scope="col">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((e) => (
                <TableRow key={e.id} className="text-base">
                  <TableHead scope="row" className="text-foreground">
                    <span className="block font-semibold">{e.title}</span>
                    <span className="block text-sm font-normal text-muted-foreground">
                      {e.subject} · {e.mode === "practice" ? "practice" : "exam"} · {e.durationMinutes} min · {formatDate(e.createdAt)}
                    </span>
                  </TableHead>
                  <TableCell>{e.teacher}</TableCell>
                  <TableCell>
                    <StatusBadge status={e.status} />
                  </TableCell>
                  <TableCell>{e.questions}</TableCell>
                  <TableCell>
                    {e.attempts}
                    {e.live ? ` (${e.live} live)` : ""}
                  </TableCell>
                  <TableCell>{e.average !== null ? `${e.average}%` : "—"}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link to="/teacher/exams/$examId" params={{ examId: e.id }} aria-label={`Open ${e.title}`}>
                          Open
                        </Link>
                      </Button>
                      {e.status === "published" && (
                        <Button type="button" size="sm" variant="outline" disabled={status.isPending} onClick={() => status.mutate({ id: e.id, status: "closed" })} aria-label={`Close ${e.title}`}>
                          Close
                        </Button>
                      )}
                      {e.status === "closed" && (
                        <Button type="button" size="sm" variant="outline" disabled={status.isPending} onClick={() => status.mutate({ id: e.id, status: "published" })} aria-label={`Reopen ${e.title}`}>
                          Reopen
                        </Button>
                      )}
                    </div>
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
