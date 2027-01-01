import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageSquareWarning } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TextAreaField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, errorMessage, formatDate, LoadingBlock, PageHeader, StatusBadge } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { listFeedback, respondFeedback } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/feedback")({
  head: () => ({ meta: [{ title: "Complaints and feedback – स्वरlekh" }, { name: "description", content: "Read and answer complaints, feedback and accommodation requests." }] }),
  validateSearch: (s: Record<string, unknown>): { status?: string } => {
    const status = s["status"];
    return typeof status === "string" && status ? { status } : {};
  },
  beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
  component: FeedbackPage,
});

const STATUSES = ["all", "open", "in_progress", "resolved"] as const;
type Item = Awaited<ReturnType<typeof listFeedback>>[number];

function FeedbackPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const filter = STATUSES.find((s) => s === search.status) ?? "all";
  const list = useServerFn(listFeedback);
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "feedback", filter], queryFn: () => list({ data: { status: filter } }) });

  return (
    <>
      <PageHeader title="Complaints and feedback" description="Messages from students and teachers, including accommodation requests." />
      <div className="mb-4 w-64">
        <Label htmlFor="fb-filter" className="mb-1.5 block font-semibold">
          Show
        </Label>
        <Select value={filter} onValueChange={(v) => void navigate({ to: ".", search: () => (v === "all" ? {} : { status: v }) })}>
          <SelectTrigger id="fb-filter">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All messages</SelectItem>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="in_progress">In progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {isLoading ? (
        <LoadingBlock label="Loading messages" />
      ) : isError || !data ? (
        <p role="alert" className="rounded-xl border-2 border-destructive p-4 font-semibold text-destructive">Messages could not be loaded. Please reload the page.</p>
      ) : !data.length ? (
        <EmptyState icon={MessageSquareWarning} title="No messages here" description="Complaints, feedback and accommodation requests appear here." />
      ) : (
        <ul className="grid gap-4 xl:grid-cols-2">
          {data.map((f) => (
            <FeedbackCard key={`${f.id}-${f.status}-${f.response}`} item={f} />
          ))}
        </ul>
      )}
    </>
  );
}

function FeedbackCard({ item }: { item: Item }) {
  const queryClient = useQueryClient();
  const respond = useServerFn(respondFeedback);
  const [response, setResponse] = useState(item.response);
  const [status, setStatus] = useState(item.status);
  const mutation = useMutation({
    mutationFn: () => respond({ data: { id: item.id, status: status as "open" | "in_progress" | "resolved", response } }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Reply saved. The sender was notified.");
    },
    onError: (e) => toast.error(errorMessage(e, "The reply could not be saved.")),
  });
  return (
    <li className="rounded-2xl border border-border bg-card p-5 shadow-soft">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={item.status} />
        <span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold capitalize">{item.category}</span>
        <span className="ml-auto text-sm text-muted-foreground">{formatDate(item.createdAt, true)}</span>
      </div>
      <h2 className="mt-3 text-xl font-bold">{item.subject}</h2>
      <p className="text-sm text-muted-foreground">
        From {item.from} · {item.email}
      </p>
      <p className="mt-2 whitespace-pre-line text-lg">{item.message}</p>
      <div className="mt-4 space-y-3 border-t border-border pt-4">
        <TextAreaField label={`Reply to ${item.from}`} rows={3} maxLength={2000} value={response} onChange={(e) => setResponse(e.target.value)} />
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-48">
            <Label htmlFor={`status-${item.id}`} className="mb-1.5 block font-semibold">
              Status
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id={`status-${item.id}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in_progress">In progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
            {mutation.isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
            Save reply
          </Button>
        </div>
      </div>
    </li>
  );
}
