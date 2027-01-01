import { useMutation, useQueryClient, useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageSquare, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Field, fieldErrors, TextAreaField, TextField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, errorMessage, formatDate, PageHeader, StatusBadge } from "@/components/ui-bits";
import { useVoice } from "@/components/voice-provider";
import { guard, useMe } from "@/hooks/use-me";
import { listMyFeedback, submitFeedback } from "@/lib/account.functions";

const myFeedbackQuery = queryOptions({ queryKey: ["feedback", "mine"], queryFn: () => listMyFeedback() });

export const Route = createFileRoute("/_authenticated/support")({
  head: () => ({ meta: [{ title: "Feedback and support – स्वरlekh" }, { name: "description", content: "Send feedback, report a problem or request an accommodation." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient),
  loader: ({ context }) => context.queryClient.ensureQueryData(myFeedbackQuery),
  component: SupportPage,
});

const schema = z.object({
  category: z.enum(["feedback", "complaint", "accessibility", "technical"]),
  subject: z.string().trim().min(3, "Add a short subject").max(120, "Keep the subject under 120 characters"),
  message: z.string().trim().min(10, "Describe the issue in at least 10 characters").max(2000, "Keep the message under 2,000 characters"),
});

const CATEGORIES = { accessibility: "Accessibility or accommodation request", technical: "Technical problem", complaint: "Complaint", feedback: "General feedback" };

function SupportPage() {
  const me = useMe();
  const { data } = useSuspenseQuery(myFeedbackQuery);
  const queryClient = useQueryClient();
  const { speak } = useVoice();
  const send = useServerFn(submitFeedback);
  const [form, setForm] = useState({ category: "accessibility", subject: "", message: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const mutation = useMutation({
    mutationFn: (input: z.infer<typeof schema>) => send({ data: input }),
    onSuccess: async () => {
      setForm({ category: "accessibility", subject: "", message: "" });
      await queryClient.invalidateQueries({ queryKey: ["feedback"] });
      toast.success("Message sent");
      void speak("Your message was sent. You will get a notification when the support team replies.");
    },
    onError: (e) => {
      const message = errorMessage(e, "Your message could not be sent.");
      toast.error(message);
      void speak(message);
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error.issues);
      setErrors(errs);
      void speak(`Please fix: ${Object.values(errs).join(". ")}`);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  };

  return (
    <>
      <PageHeader title="Feedback and support" description={me.settings.supportMessage || "Tell us what is working and what is not."} />
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-xl font-bold">Send a message</h2>
          <Field label="What is this about?" htmlFor="category">
            <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(CATEGORIES).map(([k, v]) => (
                  <SelectItem key={k} value={k}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <TextField label="Subject" required maxLength={120} value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} error={errors["subject"]} />
          <TextAreaField label="Message" required rows={6} maxLength={2000} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors["message"]} hint="Include the exam name and what you were doing, if it helps." />
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Send aria-hidden="true" />}
            {mutation.isPending ? "Sending…" : "Send message"}
          </Button>
        </form>

        <section aria-labelledby="mine-heading">
          <h2 id="mine-heading" className="mb-4 text-xl font-bold">
            Your messages
          </h2>
          {!data.length ? (
            <EmptyState icon={MessageSquare} title="No messages yet" description="Messages you send and the replies from the support team appear here." />
          ) : (
            <ul className="space-y-3">
              {data.map((f) => (
                <li key={f.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={f.status} />
                    <span className="text-sm text-muted-foreground">
                      {CATEGORIES[f.category as keyof typeof CATEGORIES] ?? f.category} · {formatDate(f.created_at)}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold">{f.subject}</h3>
                  <p className="mt-1 whitespace-pre-line">{f.message}</p>
                  {f.admin_response && (
                    <div className="mt-3 rounded-xl bg-secondary p-4 text-secondary-foreground">
                      <p className="text-sm font-bold uppercase tracking-widest">Reply from support</p>
                      <p className="mt-1 whitespace-pre-line">{f.admin_response}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
