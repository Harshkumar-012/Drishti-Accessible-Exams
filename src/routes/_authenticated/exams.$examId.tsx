import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Languages, Loader2, PlayCircle, Volume2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { errorMessage, formatDate, PageHeader, StatusBadge } from "@/components/ui-bits";
import { usePageSummary, useVoice, useVoiceHandler } from "@/components/voice-provider";
import { guard, useMe } from "@/hooks/use-me";
import { translateText } from "@/lib/account.functions";
import { examIntroQuery } from "@/lib/queries";
import { startAttempt } from "@/lib/student.functions";
import { QUESTION_TYPE_LABEL } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/exams/$examId")({
  head: () => ({ meta: [{ title: "Exam instructions – स्वरlekh" }, { name: "description", content: "Read or listen to the instructions before you start." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(examIntroQuery(params.examId)),
  component: ExamIntro,
});

function ExamIntro() {
  const { examId } = Route.useParams();
  const { data: exam } = useSuspenseQuery(examIntroQuery(examId));
  const me = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { speak } = useVoice();
  const start = useServerFn(startAttempt);
  const translate = useServerFn(translateText);
  const [language, setLanguage] = useState("Hindi");
  const [translated, setTranslated] = useState("");

  const kind = exam.mode === "practice" ? "practice set" : "exam";
  const rules = [
    `${exam.questionCount} questions worth ${exam.totalMarks} marks in total.`,
    `You have ${exam.allowedMinutes} minutes${exam.extraTimePercent ? `, which includes your ${exam.extraTimePercent} percent extra time` : ""}. The clock starts when you press Start and keeps running on the server, even if you close the page.`,
    exam.negativeMarks > 0 ? `Each wrong multiple-choice or true or false answer loses ${exam.negativeMarks} marks. Unanswered questions lose nothing.` : "There is no negative marking.",
    "Every answer is saved automatically. When the time ends, the exam is submitted for you with all saved answers.",
    exam.allowPause ? `You may pause for up to ${exam.maxPauseMinutes} minutes in total.` : "This exam cannot be paused.",
    exam.mode === "practice" ? "Because this is practice, you can ask for an explanation of any question." : "During the exam the assistant reads questions and follows commands, but it never gives hints or answers.",
    exam.showResultInstantly ? "Your result is shown as soon as you submit." : "Your result is announced after your teacher reviews the answers.",
  ];
  const summary = `${exam.title}. ${exam.subject} ${kind}, set by ${exam.teacher}. ${rules.join(" ")} ${exam.instructions ? `Instructions from your teacher: ${exam.instructions}` : ""} ${
    exam.state === "available" ? `Say start exam, or press the Start ${kind} button, when you are ready.` : exam.state === "in_progress" ? "You already started. Say start exam to continue." : ""
  }`;
  usePageSummary(summary);

  const begin = useMutation({
    mutationFn: () => start({ data: { id: exam.id } }),
    onSuccess: async (r) => {
      await queryClient.invalidateQueries({ queryKey: ["student"] });
      void navigate({ to: "/attempt/$attemptId", params: { attemptId: r.attemptId } });
    },
    onError: (e) => {
      const message = errorMessage(e, "The exam could not be started.");
      toast.error(message);
      void speak(message);
    },
  });

  const doTranslate = useMutation({
    mutationFn: () => translate({ data: { examId: exam.id, language } }),
    onSuccess: (r) => {
      setTranslated(r.text);
      void speak(`Instructions in ${language} are shown on the page.`);
    },
    onError: (e) => toast.error(errorMessage(e, "The instructions could not be translated.")),
  });

  const canStart = exam.state === "available" || exam.state === "in_progress";
  useVoiceHandler((command) => {
    if (command.type === "start" || command.type === "confirm") {
      if (canStart && !begin.isPending) begin.mutate();
      else void speak(exam.state === "completed" ? "You have already submitted this exam." : exam.state === "upcoming" ? "This exam has not opened yet." : "This exam is closed.");
      return true;
    }
    if (command.type === "read" || command.type === "read_instructions") {
      void speak(summary);
      return true;
    }
    return false;
  });

  const otherLanguages = me.settings.languages.filter((l) => l.enabled && !l.code.startsWith("en"));

  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0">
        <Link to="/exams">
          <ArrowLeft aria-hidden="true" /> All exams
        </Link>
      </Button>
      <PageHeader eyebrow={`${exam.subject} · ${kind}`} title={exam.title} {...(exam.description ? { description: exam.description } : {})} />
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="rules-heading" className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <StatusBadge status={exam.state} />
            <span className="text-muted-foreground">Set by {exam.teacher}</span>
          </div>
          <h2 id="rules-heading" className="text-xl font-bold">
            Before you start
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-lg">
            {rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          {exam.instructions && (
            <>
              <h2 className="mt-6 text-xl font-bold">Instructions from your teacher</h2>
              <p className="mt-2 whitespace-pre-line text-lg">{exam.instructions}</p>
              {otherLanguages.length > 0 && (
                <div className="mt-4 flex flex-wrap items-end gap-2">
                  <div>
                    <label htmlFor="translate-language" className="mb-1.5 block font-semibold">
                      Translate instructions into
                    </label>
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger id="translate-language" className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {otherLanguages.map((l) => (
                          <SelectItem key={l.code} value={l.label}>
                            {l.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="button" variant="outline" disabled={doTranslate.isPending} onClick={() => doTranslate.mutate()}>
                    {doTranslate.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Languages aria-hidden="true" />}
                    {doTranslate.isPending ? "Translating…" : "Translate"}
                  </Button>
                </div>
              )}
              {translated && (
                <div role="status" className="mt-4 rounded-xl bg-muted p-4">
                  <h3 className="font-bold">Instructions in {language}</h3>
                  <p className="mt-1 whitespace-pre-line text-lg">{translated}</p>
                </div>
              )}
            </>
          )}
        </section>

        <aside aria-label="Exam summary" className="space-y-4">
          <dl className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-card p-5 shadow-soft">
            {[
              ["Time allowed", `${exam.allowedMinutes} min`],
              ["Questions", String(exam.questionCount)],
              ["Total marks", String(exam.totalMarks)],
              ["Negative marking", exam.negativeMarks > 0 ? `−${exam.negativeMarks}` : "None"],
              ...(exam.startsAt ? [["Opens", formatDate(exam.startsAt, true)]] : []),
              ...(exam.endsAt ? [["Closes", formatDate(exam.endsAt, true)]] : []),
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm font-medium text-muted-foreground">{k}</dt>
                <dd className="font-display text-xl font-extrabold">{v}</dd>
              </div>
            ))}
            <div className="col-span-2">
              <dt className="text-sm font-medium text-muted-foreground">Question types</dt>
              <dd className="font-medium">
                {Object.entries(exam.typeCounts)
                  .map(([t, n]) => `${n} ${(QUESTION_TYPE_LABEL[t] ?? t).toLowerCase()}`)
                  .join(", ") || "None yet"}
              </dd>
            </div>
          </dl>
          <div className="rounded-2xl bg-navy p-5 text-navy-foreground">
            <Button type="button" variant="outlineNavy" className="w-full" onClick={() => void speak(summary, { force: true })}>
              <Volume2 aria-hidden="true" /> Read instructions aloud
            </Button>
            {canStart ? (
              <Button type="button" size="lg" variant="onNavy" className="mt-3 w-full" disabled={begin.isPending} onClick={() => begin.mutate()}>
                {begin.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <PlayCircle aria-hidden="true" />}
                {begin.isPending ? "Starting…" : exam.state === "in_progress" ? `Continue ${kind}` : `Start ${kind}`}
              </Button>
            ) : (
              <p role="status" className="mt-3 text-lg font-semibold">
                {exam.state === "completed" ? "You have already submitted this exam." : exam.state === "upcoming" ? `This exam opens on ${formatDate(exam.startsAt, true)}.` : "This exam is closed."}
              </p>
            )}
            {exam.lastAttemptId && (
              <Button asChild variant="outlineNavy" className="mt-3 w-full">
                <Link to="/results/$attemptId" params={{ attemptId: exam.lastAttemptId }}>
                  View your last result
                </Link>
              </Button>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
