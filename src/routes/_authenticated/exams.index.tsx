import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { ExamCard } from "@/components/exam-card";
import { EmptyState, PageHeader } from "@/components/ui-bits";
import { usePageSummary, useVoice, useVoiceHandler } from "@/components/voice-provider";
import { guard } from "@/hooks/use-me";
import { studentHomeQuery } from "@/lib/queries";
import { wordsToNumber } from "@/lib/voice-commands";

export const Route = createFileRoute("/_authenticated/exams/")({
  head: () => ({ meta: [{ title: "Exams – स्वरlekh" }, { name: "description", content: "Exams and practice sets assigned to you." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
  loader: ({ context }) => context.queryClient.ensureQueryData(studentHomeQuery),
  component: ExamsPage,
});

function ExamsPage() {
  const { data } = useSuspenseQuery(studentHomeQuery);
  const navigate = useNavigate();
  const { speak } = useVoice();
  const active = data.exams.filter((e) => e.state === "in_progress" || e.state === "available" || e.state === "upcoming");
  const past = data.exams.filter((e) => e.state === "completed" || e.state === "closed");

  usePageSummary(
    active.length
      ? `Exams page. ${active.length} open: ${active.map((e, i) => `Number ${i + 1}, ${e.title}, ${e.mode === "practice" ? "practice set" : "exam"}, ${e.durationMinutes} minutes, ${e.questionCount} questions`).join(". ")}. Say start exam number 1 to open the first one.`
      : "Exams page. There are no open exams right now.",
  );

  useVoiceHandler((command, heard) => {
    if (command.type !== "start" && command.type !== "goto") return false;
    const byTitle = active.find((e) => heard.toLowerCase().includes(e.title.toLowerCase().split(/[–-]/)[0]?.trim() ?? "~"));
    const n = command.type === "goto" ? command.number : (wordsToNumber(heard.replace(/start|begin|exam|test|number/gi, " ")) ?? 1);
    const exam = byTitle ?? active[n - 1];
    if (!exam) {
      void speak(`There is no exam number ${n}.`);
      return true;
    }
    if (exam.state === "in_progress" && exam.openAttemptId) void navigate({ to: "/attempt/$attemptId", params: { attemptId: exam.openAttemptId } });
    else void navigate({ to: "/exams/$examId", params: { examId: exam.id } });
    return true;
  });

  return (
    <>
      <PageHeader title="Exams" description="Everything assigned to you. Say “start exam number 1”, or press Tab to reach an exam and Enter to open it." />
      <section aria-labelledby="open-heading">
        <h2 id="open-heading" className="mb-4 text-2xl font-bold">
          Open now ({active.length})
        </h2>
        {active.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {active.map((e, i) => (
              <ExamCard key={e.id} exam={e} number={i + 1} />
            ))}
          </div>
        ) : (
          <EmptyState icon={ClipboardList} title="No open exams" description="New exams and practice sets appear here as soon as your teacher publishes them." />
        )}
      </section>
      {past.length > 0 && (
        <section aria-labelledby="past-heading" className="mt-10">
          <h2 id="past-heading" className="mb-4 text-2xl font-bold">
            Completed and closed ({past.length})
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {past.map((e, i) => (
              <ExamCard key={e.id} exam={e} number={active.length + i + 1} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
