import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock, FileQuestion, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "./ui-bits";

export interface ExamCardData {
  id: string;
  title: string;
  subject: string;
  description: string;
  mode: string;
  durationMinutes: number;
  questionCount: number;
  totalMarks: number;
  teacher: string;
  state: string;
  openAttemptId: string | null;
  lastAttemptId: string | null;
  lastPercentage: number | null;
}

export function ExamCard({ exam, number }: { exam: ExamCardData; number: number }) {
  const headingId = `exam-${exam.id}`;
  return (
    <Card className="shadow-soft">
      <CardContent className="flex h-full flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={exam.mode} label={exam.mode === "practice" ? "Practice" : "Exam"} />
          <StatusBadge status={exam.state} />
          <span className="ml-auto text-sm font-semibold text-muted-foreground">{exam.subject}</span>
        </div>
        <div>
          <h3 id={headingId} className="text-xl font-bold">
            <span className="sr-only">Number {number}: </span>
            {exam.title}
          </h3>
          {exam.description && <p className="mt-1 text-muted-foreground">{exam.description}</p>}
          <p className="mt-1 text-sm text-muted-foreground">Set by {exam.teacher}</p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base font-medium">
          <li className="flex items-center gap-1.5">
            <Clock aria-hidden="true" className="size-4 text-primary" />
            {exam.durationMinutes} minutes
          </li>
          <li className="flex items-center gap-1.5">
            <FileQuestion aria-hidden="true" className="size-4 text-primary" />
            {exam.questionCount} questions
          </li>
          <li className="flex items-center gap-1.5">
            <Award aria-hidden="true" className="size-4 text-primary" />
            {exam.totalMarks} marks
          </li>
        </ul>
        <div className="mt-auto flex flex-wrap gap-2">
          {exam.state === "in_progress" && exam.openAttemptId && (
            <Button asChild>
              <Link to="/attempt/$attemptId" params={{ attemptId: exam.openAttemptId }} aria-describedby={headingId}>
                Continue exam <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          )}
          {(exam.state === "available" || exam.state === "upcoming") && (
            <Button asChild>
              <Link to="/exams/$examId" params={{ examId: exam.id }} aria-describedby={headingId}>
                {exam.state === "upcoming" ? "View details" : exam.mode === "practice" ? "Open practice set" : "Open exam"} <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          )}
          {exam.lastAttemptId && (
            <Button asChild variant="outline">
              <Link to="/results/$attemptId" params={{ attemptId: exam.lastAttemptId }} aria-describedby={headingId}>
                View result{exam.lastPercentage !== null ? ` (${exam.lastPercentage}%)` : ""}
              </Link>
            </Button>
          )}
          {exam.state === "closed" && !exam.lastAttemptId && <p className="text-muted-foreground">This exam is closed.</p>}
        </div>
      </CardContent>
    </Card>
  );
}
