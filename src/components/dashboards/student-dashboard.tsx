import { useSuspenseQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { ClipboardList, Medal, Percent, PlayCircle, Trophy } from "lucide-react";
import { ExamCard } from "@/components/exam-card";
import { Button } from "@/components/ui/button";
import { EmptyState, PageHeader, StatCard } from "@/components/ui-bits";
import { usePageSummary, useVoice, useVoiceHandler } from "@/components/voice-provider";
import { useMe } from "@/hooks/use-me";
import { studentHomeQuery } from "@/lib/queries";

export function StudentDashboard() {
  const me = useMe();
  const { data } = useSuspenseQuery(studentHomeQuery);
  const navigate = useNavigate();
  const { speak } = useVoice();

  const open = data.exams.find((e) => e.state === "in_progress");
  const available = data.exams.filter((e) => e.state === "available");
  const first = me.profile.full_name.split(" ")[0] || "student";

  usePageSummary(
    `स्वरlekh Student Dashboard. Welcome ${first}. ` +
      (open
        ? `You have an exam in progress: ${open.title}. Say start exam to continue it. `
        : "") +
      (available.length
        ? `${available.length} ${available.length === 1 ? "exam is" : "exams are"} available: ${available.map((e) => e.title).join(", ")}. Say start exam to open the first one, or open exams to hear the full list. `
        : "There are no exams available right now. ") +
      (data.analytics.completed
        ? `You have completed ${data.analytics.completed} ${data.analytics.completed === 1 ? "exam" : "exams"} with an average of ${data.analytics.average} percent. `
        : "") +
      "Say help to hear all commands.",
  );

  useVoiceHandler((command) => {
    if (command.type !== "start") return false;

    if (open?.openAttemptId) {
      void navigate({
        to: "/attempt/$attemptId",
        params: { attemptId: open.openAttemptId },
      });
    } else if (available[0]) {
      void navigate({
        to: "/exams/$examId",
        params: { examId: available[0].id },
      });
    } else {
      void speak("There are no exams available right now.");
    }

    return true;
  });

  return (
    <>
      <PageHeader
        eyebrow="स्वरlekh | Student Dashboard"
        title={`Welcome, ${first}`}
        description="Your exams, practice sets and progress. Press Alt and V to turn the microphone on, then say “help”."
      />

      {open?.openAttemptId && (
        <div
          role="region"
          aria-label="Exam in progress"
          className="mb-6 flex flex-col gap-3 rounded-2xl bg-hero p-5 text-navy-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-bold uppercase tracking-widest">
              Exam in progress
            </p>

            <p className="text-xl font-bold">{open.title}</p>

            <p className="text-navy-foreground/85">
              The clock is still running. Your saved answers are waiting.
            </p>
          </div>

          <Button asChild size="lg" variant="onNavy">
            <Link
              to="/attempt/$attemptId"
              params={{ attemptId: open.openAttemptId }}
            >
              <PlayCircle aria-hidden="true" /> Continue exam
            </Link>
          </Button>
        </div>
      )}

      <section
        aria-label="Your progress"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          icon={ClipboardList}
          label="Available now"
          value={available.length}
          tone="primary"
        />

        <StatCard
          icon={Trophy}
          label="Completed"
          value={data.analytics.completed}
          tone="navy"
        />

        <StatCard
          icon={Percent}
          label="Average score"
          value={
            data.analytics.completed
              ? `${data.analytics.average}%`
              : "—"
          }
          tone="success"
        />

        <StatCard
          icon={Medal}
          label="Best score"
          value={
            data.analytics.completed
              ? `${data.analytics.best}%`
              : "—"
          }
          tone="warning"
        />
      </section>

      <section aria-labelledby="available-heading" className="mt-8">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id="available-heading" className="text-2xl font-bold">
            Available exams and practice sets
          </h2>

          <Button asChild variant="link">
            <Link to="/exams">View all exams</Link>
          </Button>
        </div>

        {available.length ? (
          <div className="grid gap-4 lg:grid-cols-2">
            {available.map((e, i) => (
              <ExamCard key={e.id} exam={e} number={i + 1} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ClipboardList}
            title="No exams available right now"
            description="When a teacher publishes an exam or practice set for you, it appears here and you receive a notification."
          />
        )}
      </section>

      {data.analytics.weakTopics.length > 0 && (
        <section
          aria-labelledby="weak-heading"
          className="mt-8 rounded-2xl border border-border bg-card p-5 shadow-soft"
        >
          <h2 id="weak-heading" className="text-xl font-bold">
            Topics to practise
          </h2>

          <ul className="mt-3 flex flex-wrap gap-2">
            {data.analytics.weakTopics.slice(0, 6).map((t) => (
              <li
                key={`${t.subject}-${t.topic}`}
                className="rounded-full bg-accent px-4 py-1.5 font-semibold text-accent-foreground"
              >
                {t.topic} · {t.accuracy}% correct
              </li>
            ))}
          </ul>

          <Button asChild variant="link" className="mt-2 px-0">
            <Link to="/results">Get personal study advice</Link>
          </Button>
        </section>
      )}
    </>
  );
}