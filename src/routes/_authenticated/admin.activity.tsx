import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Download, ScrollText, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, formatDate, LoadingBlock, PageHeader } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { listAuditLogs } from "@/lib/admin.functions";
import { downloadText, toCsv } from "@/lib/download";

export const Route = createFileRoute("/_authenticated/admin/activity")({
  head: () => ({ meta: [{ title: "Activity log – स्वरlekh" }, { name: "description", content: "Audit log of actions on the platform." }] }),
  validateSearch: (s: Record<string, unknown>): { q?: string; page?: number } => {
    const q = s["q"];
    const page = Number(s["page"]);
    return { ...(typeof q === "string" && q ? { q } : {}), ...(Number.isInteger(page) && page > 1 ? { page } : {}) };
  },
  beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
  component: ActivityPage,
});

function ActivityPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const page = search.page ?? 1;
  const [term, setTerm] = useState(search.q ?? "");
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (term !== (search.q ?? "")) void navigate({ to: ".", search: () => (term ? { q: term } : {}), replace: true });
    }, 350);
    return () => window.clearTimeout(t);
  }, [term, search.q, navigate]);
  const list = useServerFn(listAuditLogs);
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "audit", search.q ?? "", page], queryFn: () => list({ data: { search: search.q ?? "", page } }), placeholderData: keepPreviousData });

  return (
    <>
      <PageHeader
        title="Activity log"
        description="Who did what, and when. Exam sessions, publishing, reviews, account changes and AI use are recorded here."
        actions={
          <Button type="button" variant="outline" disabled={!data?.logs.length} onClick={() => data && downloadText("स्वरlekh-activity-log.csv", toCsv([["When", "Who", "Action", "Area", "Details"], ...data.logs.map((l) => [formatDate(l.createdAt, true), l.actor, l.action, l.entityType, l.details])]), "text/csv;charset=utf-8")}>
            <Download aria-hidden="true" /> Download this page
          </Button>
        }
      />
      <div className="mb-4 max-w-md">
        <Label htmlFor="audit-search" className="mb-1.5 block font-semibold">
          Search by person or action
        </Label>
        <div className="relative">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input id="audit-search" className="pl-10" value={term} onChange={(e) => setTerm(e.target.value)} placeholder="For example: attempt.submitted" />
        </div>
      </div>
      {isLoading ? (
        <LoadingBlock label="Loading activity" />
      ) : isError || !data ? (
        <p role="alert" className="rounded-xl border-2 border-destructive p-4 font-semibold text-destructive">The activity log could not be loaded. Please reload the page.</p>
      ) : !data.logs.length ? (
        <EmptyState icon={ScrollText} title="No activity found" description="Try a different search." />
      ) : (
        <>
          <p role="status" className="mb-2 text-muted-foreground">
            {data.total} entries · page {page} of {data.pages}
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <Table>
              <TableCaption className="sr-only">Activity log</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">When</TableHead>
                  <TableHead scope="col">Who</TableHead>
                  <TableHead scope="col">Action</TableHead>
                  <TableHead scope="col">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.logs.map((l) => (
                  <TableRow key={l.id} className="text-base">
                    <TableCell className="whitespace-nowrap">{formatDate(l.createdAt, true)}</TableCell>
                    <TableCell className="font-semibold">{l.actor}</TableCell>
                    <TableCell className="font-mono text-sm text-primary">{l.action}</TableCell>
                    <TableCell className="max-w-md break-words font-mono text-sm text-muted-foreground">{l.details === "{}" ? "—" : l.details}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <nav aria-label="Pages" className="mt-4 flex items-center justify-between">
            <Button type="button" variant="outline" disabled={page <= 1} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...(prev.q ? { q: prev.q } : {}), ...(page - 1 > 1 ? { page: page - 1 } : {}) }) })}>
              Previous page
            </Button>
            <Button type="button" variant="outline" disabled={page >= data.pages} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, page: page + 1 }) })}>
              Next page
            </Button>
          </nav>
        </>
      )}
    </>
  );
}
