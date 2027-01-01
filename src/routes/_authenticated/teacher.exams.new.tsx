import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { EMPTY_EXAM, ExamForm } from "@/components/exam-form";
import { PageHeader } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";

export const Route = createFileRoute("/_authenticated/teacher/exams/new")({
  head: () => ({ meta: [{ title: "Create exam – स्वरlekh" }, { name: "description", content: "Create and schedule a new exam or practice set." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
  component: NewExam,
});

function NewExam() {
  const navigate = useNavigate();
  return (
    <>
      <PageHeader title="Create exam" description="Set the basics first. You add questions and choose students on the next page." />
      <ExamForm initial={EMPTY_EXAM} onSaved={(id) => void navigate({ to: "/teacher/exams/$examId", params: { examId: id } })} />
    </>
  );
}
