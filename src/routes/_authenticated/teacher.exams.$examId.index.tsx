import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Activity, ArrowDown, ArrowLeft, ArrowUp, BarChart3, FileQuestion, FileUp, Loader2, Pencil, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ExamForm } from "@/components/exam-form";
import { Field, TextAreaField, TextField } from "@/components/form-field";
import { emptyQuestion, QuestionEditor, type QuestionDraft } from "@/components/question-editor";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, errorMessage, PageHeader, StatusBadge } from "@/components/ui-bits";
import { guard } from "@/hooks/use-me";
import { examEditorQuery } from "@/lib/teacher-queries";
import { addQuestions, deleteExam, deleteQuestion, generateQuestions, importQuestionPaper, moveQuestion, saveQuestion, setAssignments, setExamStatus } from "@/lib/teacher.functions";
import { QUESTION_TYPE_LABEL } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/teacher/exams/$examId/")({
  head: () => ({ meta: [{ title: "Manage exam – स्वरlekh" }, { name: "description", content: "Questions, settings and student assignment." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
  loader: ({ context, params }) => context.queryClient.ensureQueryData(examEditorQuery(params.examId)),
  component: ExamEditor,
});

const TYPES = ["mcq", "true_false", "fill_blank", "descriptive"] as const;

function ExamEditor() {
  const { examId } = Route.useParams();
  const { data } = useSuspenseQuery(examEditorQuery(examId));
  const { exam, questions } = data;
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["teacher"] });
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
  };
  const onError = (fallback: string) => (e: unknown) => {
    toast.error(errorMessage(e, fallback));
  };

  const [editing, setEditing] = useState<QuestionDraft | null>(null);
  const [toDelete, setToDelete] = useState<{ id: string; text: string } | null>(null);
  const [deleteExamOpen, setDeleteExamOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [ai, setAi] = useState({ topic: "", count: 5, difficulty: "mixed", types: ["mcq", "true_false", "fill_blank"] as string[] });
  const [paperOpen, setPaperOpen] = useState(false);
  const [paper, setPaper] = useState("");
  const [drafts, setDrafts] = useState<QuestionDraft[] | null>(null);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [assignAll, setAssignAll] = useState(exam.assign_all);
  const [assigned, setAssigned] = useState<Set<string>>(new Set(data.assigned));
  const fileRef = useRef<HTMLInputElement>(null);

  const saveQ = useServerFn(saveQuestion);
  const removeQ = useServerFn(deleteQuestion);
  const moveQ = useServerFn(moveQuestion);
  const addQs = useServerFn(addQuestions);
  const gen = useServerFn(generateQuestions);
  const importPaper = useServerFn(importQuestionPaper);
  const setStatus = useServerFn(setExamStatus);
  const removeExam = useServerFn(deleteExam);
  const assign = useServerFn(setAssignments);

  const save = useMutation({
    mutationFn: (q: QuestionDraft) => {
      const { id, ...question } = q;
      return saveQ({ data: { examId, ...(id ? { id } : {}), question } });
    },
    onSuccess: async () => {
      setEditing(null);
      await refresh();
      toast.success("Question saved");
    },
    onError: onError("The question could not be saved."),
  });
  const remove = useMutation({
    mutationFn: (id: string) => removeQ({ data: { examId, id } }),
    onSuccess: async () => {
      setToDelete(null);
      await refresh();
      toast.success("Question deleted");
    },
    onError: onError("The question could not be deleted."),
  });
  const move = useMutation({ mutationFn: (v: { id: string; direction: "up" | "down" }) => moveQ({ data: { examId, ...v } }), onSuccess: refresh, onError: onError("The question could not be moved.") });
  const status = useMutation({
    mutationFn: (s: "draft" | "published" | "closed") => setStatus({ data: { id: examId, status: s } }),
    onSuccess: async (_, s) => {
      await refresh();
      toast.success(s === "published" ? "Exam published. Students were notified." : s === "closed" ? "Exam closed" : "Exam moved back to draft");
    },
    onError: onError("The exam status could not be changed."),
  });
  const destroy = useMutation({
    mutationFn: () => removeExam({ data: { id: examId } }),
    onSuccess: async () => {
      await refresh();
      toast.success("Exam deleted");
      void navigate({ to: "/teacher/exams" });
    },
    onError: onError("The exam could not be deleted."),
  });
  const generate = useMutation({
    mutationFn: () => gen({ data: { subject: exam.subject, topic: ai.topic, count: ai.count, difficulty: ai.difficulty as "easy" | "medium" | "hard" | "mixed", types: ai.types as (typeof TYPES)[number][] } }),
    onSuccess: (r) => {
      setAiOpen(false);
      setDrafts(r.questions);
      setPicked(new Set(r.questions.map((_, i) => i)));
      if (!r.questions.length) toast.error("The AI returned no usable questions. Try a more specific topic.");
    },
    onError: onError("Questions could not be generated."),
  });
  const importQ = useMutation({
    mutationFn: () => importPaper({ data: { text: paper } }),
    onSuccess: (r) => {
      setPaperOpen(false);
      setDrafts(r.questions);
      setPicked(new Set(r.questions.map((_, i) => i)));
      if (!r.questions.length) toast.error("No questions were found in that paper.");
    },
    onError: onError("The question paper could not be read."),
  });
  const addDrafts = useMutation({
    mutationFn: () => addQs({ data: { examId, questions: (drafts ?? []).filter((_, i) => picked.has(i)).map(({ id: _id, ...q }) => q) } }),
    onSuccess: async (r) => {
      setDrafts(null);
      await refresh();
      toast.success(`${r.added} ${r.added === 1 ? "question" : "questions"} added`);
    },
    onError: onError("The questions could not be added."),
  });
  const saveAssign = useMutation({
    mutationFn: () => assign({ data: { examId, assignAll, studentIds: [...assigned] } }),
    onSuccess: async () => {
      await refresh();
      toast.success("Assignment saved");
    },
    onError: onError("The assignment could not be saved."),
  });

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > 200_000) {
      toast.error("That file is too large. Upload a text file under 200 KB.");
      return;
    }
    setPaper((await file.text()).slice(0, 20000));
  };

  const totalMarks = questions.reduce((s, q) => s + q.marks, 0);

  return (
    <>
      <Button asChild variant="link" className="mb-2 px-0">
        <Link to="/teacher/exams">
          <ArrowLeft aria-hidden="true" /> My exams
        </Link>
      </Button>
      <PageHeader
        eyebrow={`${exam.subject} · ${exam.mode === "practice" ? "practice set" : "exam"}`}
        title={exam.title}
        description={`${questions.length} questions · ${totalMarks} marks · ${exam.duration_minutes} minutes · ${data.attempts} attempts`}
        actions={
          <>
            <StatusBadge status={exam.status} />
            {exam.status !== "published" && (
              <Button type="button" disabled={status.isPending} onClick={() => status.mutate("published")}>
                <Send aria-hidden="true" /> Publish
              </Button>
            )}
            {exam.status === "published" && (
              <Button type="button" variant="outline" disabled={status.isPending} onClick={() => status.mutate("closed")}>
                Close exam
              </Button>
            )}
            {exam.status !== "draft" && data.attempts === 0 && (
              <Button type="button" variant="outline" disabled={status.isPending} onClick={() => status.mutate("draft")}>
                Back to draft
              </Button>
            )}
            <Button asChild variant="outline">
              <Link to="/teacher/exams/$examId/live" params={{ examId }}>
                <Activity aria-hidden="true" /> Live
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/teacher/exams/$examId/results" params={{ examId }}>
                <BarChart3 aria-hidden="true" /> Results
              </Link>
            </Button>
          </>
        }
      />

      <Tabs defaultValue="questions">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="questions" className="min-h-10 px-4 text-base">Questions</TabsTrigger>
          <TabsTrigger value="students" className="min-h-10 px-4 text-base">Students</TabsTrigger>
          <TabsTrigger value="settings" className="min-h-10 px-4 text-base">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="questions" className="mt-5">
          <div className="mb-4 flex flex-wrap gap-2">
            <Button type="button" onClick={() => setEditing(emptyQuestion())}>
              <Plus aria-hidden="true" /> Add question
            </Button>
            <Button type="button" variant="secondary" onClick={() => setAiOpen(true)}>
              <Sparkles aria-hidden="true" /> Generate with AI
            </Button>
            <Button type="button" variant="outline" onClick={() => setPaperOpen(true)}>
              <FileUp aria-hidden="true" /> Upload question paper
            </Button>
          </div>
          {data.attempts > 0 && <p className="mb-4 rounded-xl bg-muted p-3">Students have already taken this exam. If you change marks or answers, their results are recalculated.</p>}
          {!questions.length ? (
            <EmptyState icon={FileQuestion} title="No questions yet" description="Add questions one at a time, generate a set with AI, or upload an existing question paper." />
          ) : (
            <ol className="space-y-3">
              {questions.map((q, i) => (
                <li key={q.id} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                    <span className="rounded-full bg-accent px-3 py-1 text-accent-foreground">Question {i + 1}</span>
                    <span className="rounded-full bg-muted px-3 py-1">{QUESTION_TYPE_LABEL[q.type] ?? q.type}</span>
                    <span className="rounded-full bg-muted px-3 py-1">{q.marks} marks</span>
                    <span className="rounded-full bg-muted px-3 py-1">{q.topic}</span>
                    <span className="rounded-full bg-muted px-3 py-1 capitalize">{q.difficulty}</span>
                    <div className="ml-auto flex gap-1">
                      <Button type="button" variant="outline" size="icon" aria-label={`Move question ${i + 1} up`} disabled={i === 0 || move.isPending} onClick={() => move.mutate({ id: q.id, direction: "up" })}>
                        <ArrowUp aria-hidden="true" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" aria-label={`Move question ${i + 1} down`} disabled={i === questions.length - 1 || move.isPending} onClick={() => move.mutate({ id: q.id, direction: "down" })}>
                        <ArrowDown aria-hidden="true" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" aria-label={`Edit question ${i + 1}`} onClick={() => setEditing({ ...q, type: q.type as QuestionDraft["type"], difficulty: q.difficulty as QuestionDraft["difficulty"] })}>
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button type="button" variant="outline" size="icon" aria-label={`Delete question ${i + 1}`} onClick={() => setToDelete({ id: q.id, text: q.text })}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                  <p className="mt-3 text-lg font-semibold">{q.text}</p>
                  {q.type === "mcq" && (
                    <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                      {q.options.map((o) => (
                        <li key={o.key} className={o.key === q.correct ? "font-bold text-success" : ""}>
                          {o.key}. {o.text}
                          {o.key === q.correct && " (correct)"}
                        </li>
                      ))}
                    </ul>
                  )}
                  {q.type !== "mcq" && (
                    <p className="mt-2">
                      <span className="font-semibold">{q.type === "descriptive" ? "Model answer: " : "Answer: "}</span>
                      {q.correct || "—"}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </TabsContent>

        <TabsContent value="students" className="mt-5">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-xl font-bold">Who can take this exam</h2>
            <label htmlFor="assign-all" className="mt-4 flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 text-lg font-semibold">
              <Checkbox id="assign-all" checked={assignAll} onCheckedChange={(v) => setAssignAll(v === true)} className="size-5" />
              All students
            </label>
            {!assignAll && (
              <fieldset className="mt-4">
                <legend className="mb-2 text-base font-semibold">
                  Selected students ({assigned.size} of {data.students.length})
                </legend>
                {!data.students.length ? (
                  <p className="text-muted-foreground">No students are registered yet.</p>
                ) : (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {data.students.map((s) => (
                      <li key={s.id}>
                        <label htmlFor={`st-${s.id}`} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-2">
                          <Checkbox
                            id={`st-${s.id}`}
                            className="size-5"
                            checked={assigned.has(s.id)}
                            onCheckedChange={(v) =>
                              setAssigned((prev) => {
                                const next = new Set(prev);
                                if (v === true) next.add(s.id);
                                else next.delete(s.id);
                                return next;
                              })
                            }
                          />
                          <span>
                            <span className="block font-semibold">{s.full_name || s.email}</span>
                            <span className="block text-sm text-muted-foreground">
                              {s.email}
                              {s.grade ? ` · ${s.grade}` : ""}
                            </span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </fieldset>
            )}
            <Button type="button" className="mt-5" disabled={saveAssign.isPending} onClick={() => saveAssign.mutate()}>
              {saveAssign.isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
              Save assignment
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="mt-5 space-y-6">
          <ExamForm initial={{ id: exam.id, title: exam.title, subject: exam.subject, description: exam.description, instructions: exam.instructions, mode: exam.mode, duration_minutes: exam.duration_minutes, negative_marks: exam.negative_marks, starts_at: exam.starts_at, ends_at: exam.ends_at, show_result_instantly: exam.show_result_instantly, allow_pause: exam.allow_pause, max_pause_minutes: exam.max_pause_minutes }} onSaved={() => undefined} />
          <section aria-labelledby="danger-heading" className="rounded-2xl border-2 border-destructive bg-card p-6">
            <h2 id="danger-heading" className="text-xl font-bold">
              Delete this exam
            </h2>
            <p className="mt-1 text-muted-foreground">Deletes the exam, its questions and every student attempt. This cannot be undone.</p>
            <Button type="button" variant="destructive" className="mt-4" onClick={() => setDeleteExamOpen(true)}>
              <Trash2 aria-hidden="true" /> Delete exam
            </Button>
          </section>
        </TabsContent>
      </Tabs>

      {editing && <QuestionEditor key={editing.id ?? "new"} open initial={editing} subject={exam.subject} saving={save.isPending} onClose={() => setEditing(null)} onSave={(q) => save.mutate(q)} />}

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this question?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">“{toDelete?.text}” will be removed, along with any answers students gave to it.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep question</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                if (toDelete) remove.mutate(toDelete.id);
              }}
            >
              {remove.isPending ? "Deleting…" : "Delete question"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteExamOpen} onOpenChange={setDeleteExamOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{exam.title}”?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              This deletes {questions.length} questions and {data.attempts} student attempts. It cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep exam</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                destroy.mutate();
              }}
            >
              {destroy.isPending ? "Deleting…" : "Delete exam"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={aiOpen} onOpenChange={setAiOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Generate questions with AI</DialogTitle>
            <DialogDescription>You review every question before it is added to the exam.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            <TextAreaField label="Topic or syllabus" required rows={3} value={ai.topic} onChange={(e) => setAi({ ...ai, topic: e.target.value })} hint={`For example: “Photosynthesis and plant nutrition for Class 10”. Subject: ${exam.subject}.`} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Number of questions" type="number" min={1} max={15} value={ai.count} onChange={(e) => setAi({ ...ai, count: Math.min(15, Math.max(1, Number(e.target.value) || 1)) })} />
              <Field label="Difficulty" htmlFor="ai-difficulty">
                <Select value={ai.difficulty} onValueChange={(v) => setAi({ ...ai, difficulty: v })}>
                  <SelectTrigger id="ai-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mixed">Mixed</SelectItem>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
            <fieldset>
              <legend className="mb-2 text-base font-semibold">Question types</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {TYPES.map((t) => (
                  <label key={t} htmlFor={`ai-${t}`} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border px-3">
                    <Checkbox id={`ai-${t}`} className="size-5" checked={ai.types.includes(t)} onCheckedChange={(v) => setAi({ ...ai, types: v === true ? [...ai.types, t] : ai.types.filter((x) => x !== t) })} />
                    {QUESTION_TYPE_LABEL[t]}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setAiOpen(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={generate.isPending || ai.topic.trim().length < 2 || !ai.types.length} onClick={() => generate.mutate()}>
              {generate.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Sparkles aria-hidden="true" />}
              {generate.isPending ? "Generating, this can take a minute…" : "Generate"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={paperOpen} onOpenChange={setPaperOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">Upload a question paper</DialogTitle>
            <DialogDescription>Upload a plain text file (.txt, .md or .csv) or paste the paper. AI turns it into structured questions for you to review.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label htmlFor="paper-file" className="mb-1.5 block text-base font-semibold">
                Question paper file
              </label>
              <input ref={fileRef} id="paper-file" type="file" accept=".txt,.md,.csv,text/plain" onChange={(e) => void onFile(e.target.files?.[0])} className="block w-full rounded-lg border border-input bg-card p-2 text-base file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:font-semibold file:text-primary-foreground" />
            </div>
            <TextAreaField label="Question paper text" rows={10} value={paper} onChange={(e) => setPaper(e.target.value)} hint={`${paper.length.toLocaleString()} of 20,000 characters`} maxLength={20000} />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setPaperOpen(false)}>
              Cancel
            </Button>
            <Button type="button" disabled={importQ.isPending || paper.trim().length < 20} onClick={() => importQ.mutate()}>
              {importQ.isPending ? <Loader2 aria-hidden="true" className="animate-spin" /> : <FileUp aria-hidden="true" />}
              {importQ.isPending ? "Reading the paper…" : "Extract questions"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!drafts?.length} onOpenChange={(o) => !o && setDrafts(null)}>
        <DialogContent className="max-h-[92vh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Review {drafts?.length} questions</DialogTitle>
            <DialogDescription>Untick any question you do not want. You can edit questions after adding them.</DialogDescription>
          </DialogHeader>
          <ol className="space-y-3">
            {drafts?.map((q, i) => (
              <li key={i} className="rounded-xl border border-border p-4">
                <label htmlFor={`draft-${i}`} className="flex cursor-pointer items-start gap-3">
                  <Checkbox
                    id={`draft-${i}`}
                    className="mt-1 size-5"
                    checked={picked.has(i)}
                    onCheckedChange={(v) =>
                      setPicked((prev) => {
                        const next = new Set(prev);
                        if (v === true) next.add(i);
                        else next.delete(i);
                        return next;
                      })
                    }
                  />
                  <span>
                    <span className="block text-sm font-semibold text-muted-foreground">
                      {QUESTION_TYPE_LABEL[q.type]} · {q.marks} marks · {q.topic} · {q.difficulty}
                    </span>
                    <span className="block text-lg font-semibold">{q.text}</span>
                    {q.type === "mcq" && <span className="block">{q.options.map((o) => `${o.key}. ${o.text}`).join("   ")}</span>}
                    <span className="block text-success">Answer: {q.correct}</span>
                  </span>
                </label>
              </li>
            ))}
          </ol>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setDrafts(null)}>
              Discard
            </Button>
            <Button type="button" disabled={addDrafts.isPending || !picked.size} onClick={() => addDrafts.mutate()}>
              {addDrafts.isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
              Add {picked.size} {picked.size === 1 ? "question" : "questions"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
