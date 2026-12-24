import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, CheckCircle2, ChevronLeft, ChevronRight, Clock, CloudOff, Eraser, Lightbulb, Loader2, Mic, Pause, Play, Save, Send, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { usePrefs } from "@/components/prefs-provider";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage, Logo } from "@/components/ui-bits";
import { VoicePanel } from "@/components/voice-panel";
import { useVoice, useVoiceHandler } from "@/components/voice-provider";
import { guard } from "@/hooks/use-me";
import { attemptQuery } from "@/lib/queries";
import { explainQuestion, getAttemptSession, saveAnswer, setAttemptPaused, submitAttempt, syncAttempt } from "@/lib/student.functions";
import { dueAnnouncement, formatClock, spokenRemaining } from "@/lib/timer";
import { QUESTION_TYPE_LABEL } from "@/lib/types";
import { cn } from "@/lib/utils";
import { EXAM_HELP, parseCommand, type VoiceCommand } from "@/lib/voice-commands";

export const Route = createFileRoute("/_authenticated/attempt/$attemptId")({
  head: () => ({ meta: [{ title: "Exam in progress – DRISHTI" }, { name: "description", content: "Live accessible examination." }, { name: "robots", content: "noindex" }] }),
  beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
  loader: async ({ context, params }) => {
    const session = await context.queryClient.fetchQuery(attemptQuery(params.attemptId));
    if (!session.open) throw redirect({ to: "/submitted/$attemptId", params: { attemptId: params.attemptId } });
    return null;
  },
  component: AttemptPage,
});

type SaveState = "saved" | "saving" | "unsaved" | "error";

interface LocalAnswer {
  text: string;
  bookmarked: boolean;
}

function AttemptPage() {
  const { attemptId } = Route.useParams();
  const { data } = useSuspenseQuery(attemptQuery(attemptId));
  const navigate = useNavigate();
  // The loader redirects closed attempts; this covers a refetch that finds the attempt closed.
  useEffect(() => {
    if (!data.open) void navigate({ to: "/submitted/$attemptId", params: { attemptId }, replace: true });
  }, [data.open, attemptId, navigate]);
  if (!data.open) return null;
  return <ExamRunner key={attemptId} session={data} />;
}

type Session = Extract<Awaited<ReturnType<typeof getAttemptSession>>, { open: true }>;

function ExamRunner({ session }: { session: Session }) {
  const { attemptId, exam, questions } = session;
  const navigate = useNavigate();
  const { prefs } = usePrefs();
  const { speak, announce, stopSpeaking, startListening, listening, setKeepListening, sttSupported } = useVoice();

  const [index, setIndex] = useState(() => Math.min(session.currentPosition, Math.max(0, questions.length - 1)));
  const [answers, setAnswers] = useState<Record<string, LocalAnswer>>(() => Object.fromEntries(session.answers.map((a) => [a.questionId, { text: a.text, bookmarked: a.bookmarked }])));
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [deadlineMs, setDeadlineMs] = useState(session.deadlineMs);
  const [paused, setPaused] = useState(session.paused);
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.round((session.deadlineMs - session.serverNowMs) / 1000)));
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [explaining, setExplaining] = useState(false);

  // Server time minus this device's time, so a wrong device clock cannot change the countdown.
  const offset = useRef(session.serverNowMs - Date.now());
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const indexRef = useRef(index);
  indexRef.current = index;
  const dirty = useRef(new Set<string>());
  const saveTimer = useRef<number | null>(null);
  const finished = useRef(false);
  const prevRemaining = useRef(remaining);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const dictatingRef = useRef(false);
  dictatingRef.current = dictating;

  const question = questions[index];
  const current: LocalAnswer = (question && answers[question.id]) || { text: "", bookmarked: false };
  const answeredCount = useMemo(() => questions.filter((q) => answers[q.id]?.text.trim()).length, [questions, answers]);
  const isPractice = exam.mode === "practice";

  // ---- saving ---------------------------------------------------------------------------
  const flush = useCallback(async (): Promise<boolean> => {
    if (saveTimer.current) {
      window.clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    const ids = [...dirty.current];
    if (!ids.length) return true;
    setSaveState("saving");
    let ok = true;
    for (const id of ids) {
      const a = answersRef.current[id] ?? { text: "", bookmarked: false };
      try {
        const res = await saveAnswer({ data: { attemptId, questionId: id, text: a.text, bookmarked: a.bookmarked } });
        if (res.saved || res.reason !== "paused") dirty.current.delete(id);
        if (!res.saved && res.reason === "paused") ok = false;
      } catch {
        ok = false;
      }
    }
    setSaveState(ok ? "saved" : "error");
    return ok;
  }, [attemptId]);

  const update = useCallback(
    (questionId: string, patch: Partial<LocalAnswer>, immediate = false) => {
      setAnswers((prev) => {
        const next = { ...prev, [questionId]: { ...(prev[questionId] ?? { text: "", bookmarked: false }), ...patch } };
        answersRef.current = next;
        return next;
      });
      dirty.current.add(questionId);
      setSaveState("unsaved");
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      if (immediate) void flush();
      else saveTimer.current = window.setTimeout(() => void flush(), 800);
    },
    [flush],
  );

  // ---- speaking -------------------------------------------------------------------------
  const describe = useCallback(
    (i: number, withOptions = true): string => {
      const q = questions[i];
      if (!q) return "";
      const a = answersRef.current[q.id];
      const parts = [`Question ${i + 1} of ${questions.length}. ${QUESTION_TYPE_LABEL[q.type] ?? "Question"}, ${q.marks} ${q.marks === 1 ? "mark" : "marks"}.`, q.text];
      if (withOptions && q.type === "mcq") parts.push(q.options.map((o) => `Option ${o.key}: ${o.text}.`).join(" "));
      if (q.type === "true_false") parts.push("Say select true, or select false.");
      if (q.type === "fill_blank") parts.push("Say answer, followed by the missing word.");
      if (q.type === "descriptive") parts.push("Say start dictation to speak your answer.");
      if (a?.text.trim()) {
        const chosen = q.type === "mcq" ? `option ${a.text}, ${q.options.find((o) => o.key === a.text)?.text ?? ""}` : a.text;
        parts.push(`Your saved answer is: ${chosen}.`);
      }
      if (a?.bookmarked) parts.push("This question is bookmarked.");
      return parts.join(" ");
    },
    [questions],
  );

  const goTo = useCallback(
    (i: number, viaVoice = false) => {
      if (i < 0 || i >= questions.length) {
        void speak(i < 0 ? "This is the first question." : `This is the last question. You have answered ${questions.filter((q) => answersRef.current[q.id]?.text.trim()).length} of ${questions.length}. Say submit exam when you are ready.`);
        return;
      }
      void flush();
      setIndex(i);
      indexRef.current = i;
      setExplanation("");
      if (viaVoice || prefs.auto_read) void speak(describe(i));
      window.setTimeout(() => headingRef.current?.focus({ preventScroll: false }), 30);
    },
    [questions, speak, flush, describe, prefs.auto_read],
  );

  const statusText = useCallback((): string => {
    const unanswered = questions.map((q, i) => (answersRef.current[q.id]?.text.trim() ? null : i + 1)).filter((n): n is number => n !== null);
    const marked = questions.map((q, i) => (answersRef.current[q.id]?.bookmarked ? i + 1 : null)).filter((n): n is number => n !== null);
    return (
      `You are on question ${indexRef.current + 1} of ${questions.length}. ${questions.length - unanswered.length} answered. ` +
      (unanswered.length ? `Not answered: ${unanswered.length === 1 ? "question" : "questions"} ${unanswered.join(", ")}. ` : "All questions are answered. ") +
      (marked.length ? `Bookmarked: ${marked.join(", ")}. ` : "")
    );
  }, [questions]);

  const selectOption = useCallback(
    (option: string) => {
      const q = questions[indexRef.current];
      if (!q) return;
      if (pausedRef.current) {
        void speak("The exam is paused. Say resume to continue.");
        return;
      }
      if (q.type === "mcq") {
        const o = q.options.find((x) => x.key === option);
        if (!o) {
          void speak(`This question has options ${q.options.map((x) => x.key).join(", ")}.`);
          return;
        }
        update(q.id, { text: o.key }, true);
        void speak(`Option ${o.key}, ${o.text}, selected and saved.`);
      } else if (q.type === "true_false") {
        const value = option === "true" || option === "A" ? "true" : option === "false" || option === "B" ? "false" : null;
        if (!value) {
          void speak("Say select true, or select false.");
          return;
        }
        update(q.id, { text: value }, true);
        void speak(`${value === "true" ? "True" : "False"} selected and saved.`);
      } else {
        void speak("This question needs a spoken or typed answer. Say start dictation, or say answer followed by your answer.");
      }
    },
    [questions, speak, update],
  );

  const stopDictation = useCallback(() => {
    setDictating(false);
    dictatingRef.current = false;
    setKeepListening(false);
    void flush();
    const q = questions[indexRef.current];
    const text = q ? (answersRef.current[q.id]?.text ?? "") : "";
    void speak(text.trim() ? `Dictation stopped and saved. Your answer is: ${text}` : "Dictation stopped. No answer was recorded.");
  }, [flush, questions, setKeepListening, speak]);

  const startDictation = useCallback(() => {
    const q = questions[indexRef.current];
    if (!q || (q.type !== "descriptive" && q.type !== "fill_blank")) {
      void speak("Dictation is for written answers. For this question say select, followed by the option.");
      return;
    }
    if (!sttSupported) {
      void speak("Speech recognition is not available in this browser. Type your answer in the answer box instead.");
      return;
    }
    setDictating(true);
    dictatingRef.current = true;
    setKeepListening(true);
    void speak("Dictation started. Speak your answer in short sentences. Say stop dictation when you have finished.").then(() => startListening());
  }, [questions, speak, sttSupported, setKeepListening, startListening]);

  // ---- submit ---------------------------------------------------------------------------
  const submit = useCallback(
    async (auto: boolean) => {
      if (finished.current) return;
      finished.current = true;
      setSubmitting(true);
      setConfirmOpen(false);
      setKeepListening(false);
      await flush();
      try {
        await submitAttempt({ data: { attemptId, auto } });
        void speak(auto ? "Time is up. Your exam was submitted automatically with all saved answers." : "Your exam has been submitted.");
        void navigate({ to: "/submitted/$attemptId", params: { attemptId }, replace: true });
      } catch (e) {
        finished.current = false;
        setSubmitting(false);
        const message = errorMessage(e, "The exam could not be submitted. Check your connection and try again.");
        toast.error(message);
        void speak(message);
      }
    },
    [attemptId, flush, navigate, setKeepListening, speak],
  );

  const askSubmit = useCallback(() => {
    setConfirmOpen(true);
    const left = questions.length - questions.filter((q) => answersRef.current[q.id]?.text.trim()).length;
    void speak(`${left ? `${left} ${left === 1 ? "question is" : "questions are"} not answered. ` : "All questions are answered. "}After submitting you cannot change your answers. Say confirm to submit, or cancel to go back.`);
  }, [questions, speak]);

  const togglePause = useCallback(
    async (want: boolean) => {
      if (!exam.allowPause) {
        void speak("Pausing is not allowed in this exam.");
        return;
      }
      try {
        if (want) await flush();
        const res = await setAttemptPaused({ data: { attemptId, paused: want } });
        offset.current = res.serverNowMs - Date.now();
        setDeadlineMs(res.deadlineMs);
        setPaused(res.paused);
        void speak(res.paused ? "Exam paused. The clock has stopped. Say resume when you are ready." : "Exam resumed. The clock is running.");
      } catch (e) {
        const message = errorMessage(e, "The exam could not be paused.");
        toast.error(message);
        void speak(message);
      }
    },
    [attemptId, exam.allowPause, flush, speak],
  );

  const explain = useCallback(async () => {
    const q = questions[indexRef.current];
    if (!q) return;
    if (!isPractice) {
      void speak("Explanations are only available in practice sets. During an exam I cannot give hints or answers.");
      return;
    }
    setExplaining(true);
    void speak("Preparing an explanation.");
    try {
      const res = await explainQuestion({ data: { attemptId, questionId: q.id, answer: answersRef.current[q.id]?.text ?? "" } });
      setExplanation(res.explanation);
      void speak(res.explanation);
    } catch (e) {
      const message = errorMessage(e, "The explanation is not available right now.");
      toast.error(message);
      void speak(message);
    } finally {
      setExplaining(false);
    }
  }, [attemptId, isPractice, questions, speak]);

  // ---- voice commands ---------------------------------------------------------------------
  const handleCommand = useCallback(
    (command: VoiceCommand, heard: string): boolean => {
      const q = questions[indexRef.current];
      if (dictatingRef.current && q) {
        if (command.type === "stop_dictation" || command.type === "save" || command.type === "stop_listening") stopDictation();
        else if (command.type === "clear") {
          update(q.id, { text: "" });
          void speak("Answer cleared. Keep speaking, or say stop dictation.");
        } else {
          const existing = answersRef.current[q.id]?.text ?? "";
          const sentence = heard.trim().charAt(0).toUpperCase() + heard.trim().slice(1);
          update(q.id, { text: q.type === "fill_blank" ? heard.trim() : `${existing}${existing ? " " : ""}${sentence}${/[.!?]$/.test(sentence) ? "" : "."}` });
        }
        return true;
      }
      if (confirmOpen) {
        if (command.type === "confirm" || command.type === "submit") void submit(false);
        else if (command.type === "cancel" || command.type === "previous") {
          setConfirmOpen(false);
          void speak("Cancelled. You are back in the exam.");
        } else void speak("Say confirm to submit, or cancel to go back.");
        return true;
      }
      switch (command.type) {
        case "read":
        case "start":
          void speak(describe(indexRef.current));
          return true;
        case "read_options":
          void speak(q?.type === "mcq" ? q.options.map((o) => `Option ${o.key}: ${o.text}.`).join(" ") : "This question has no options.");
          return true;
        case "next":
          goTo(indexRef.current + 1, true);
          return true;
        case "previous":
          goTo(indexRef.current - 1, true);
          return true;
        case "goto":
          if (command.number > questions.length) void speak(`This exam has ${questions.length} questions.`);
          else goTo(command.number - 1, true);
          return true;
        case "select":
          selectOption(command.option);
          return true;
        case "answer": {
          if (!q) return true;
          if (q.type === "mcq" || q.type === "true_false") {
            const again = parseCommand(`select ${command.text}`);
            if (again.type === "select") selectOption(again.option);
            else void speak("Say select, followed by the option.");
          } else if (pausedRef.current) void speak("The exam is paused. Say resume to continue.");
          else {
            update(q.id, { text: command.text }, true);
            void speak(`Answer saved: ${command.text}`);
          }
          return true;
        }
        case "dictate":
          startDictation();
          return true;
        case "stop_dictation":
          void speak("Dictation is not running.");
          return true;
        case "save":
          void flush().then((ok) => speak(ok ? "Answer saved." : "The answer could not be saved yet. I will keep trying."));
          return true;
        case "clear":
          if (q) {
            update(q.id, { text: "" }, true);
            void speak("Answer cleared.");
          }
          return true;
        case "bookmark":
          if (q) {
            const next = !(answersRef.current[q.id]?.bookmarked ?? false);
            update(q.id, { bookmarked: next }, true);
            void speak(next ? `Question ${indexRef.current + 1} bookmarked.` : "Bookmark removed.");
          }
          return true;
        case "time":
          void speak(pausedRef.current ? `The exam is paused. ${spokenRemaining(prevRemaining.current)}.` : `${spokenRemaining(prevRemaining.current)}.`);
          return true;
        case "status":
          void speak(`${statusText()} ${spokenRemaining(prevRemaining.current)}.`);
          return true;
        case "submit":
          askSubmit();
          return true;
        case "confirm":
        case "cancel":
          void speak("There is nothing to confirm. Say submit exam when you want to finish.");
          return true;
        case "pause":
          void togglePause(true);
          return true;
        case "resume":
          void togglePause(false);
          return true;
        case "explain":
          void explain();
          return true;
        case "help":
          void speak(EXAM_HELP + (isPractice ? " In practice sets you can also say explain." : ""));
          return true;
        case "navigate":
        case "logout":
          void speak("You are in an exam. Submit the exam before leaving this page.");
          return true;
        case "read_page":
          void speak(`${exam.title}. ${statusText()} ${spokenRemaining(prevRemaining.current)}.`);
          return true;
        default:
          return false;
      }
    },
    [askSubmit, confirmOpen, describe, exam.title, explain, flush, goTo, isPractice, questions, selectOption, speak, startDictation, statusText, stopDictation, submit, togglePause, update],
  );
  useVoiceHandler(handleCommand);

  // ---- clock ------------------------------------------------------------------------------
  useEffect(() => {
    const tick = () => {
      if (finished.current || pausedRef.current) return;
      const now = Date.now() + offset.current;
      const left = Math.max(0, Math.round((deadlineMs - now) / 1000));
      const due = dueAnnouncement(prevRemaining.current, left, prefs.timer_announce_minutes);
      prevRemaining.current = left;
      setRemaining(left);
      if (due) {
        const message = due.kind === "warning" ? `Warning. ${due.minutes} ${due.minutes === 1 ? "minute" : "minutes"} remaining.` : `${due.minutes} minutes remaining.`;
        void speak(message, { interrupt: false });
        announce(message, due.kind === "warning");
        if (due.kind === "warning") toast.warning(message);
      }
      if (left <= 0) void submit(true);
    };
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [deadlineMs, prefs.timer_announce_minutes, speak, announce, submit]);

  // Regular sync: reports the current question, picks up extra time, retries unsaved answers.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (finished.current) return;
      if (dirty.current.size) void flush();
      syncAttempt({ data: { attemptId, position: indexRef.current } })
        .then((res) => {
          if (!res.open) {
            if (!finished.current) {
              finished.current = true;
              void speak("This exam has been submitted.");
              void navigate({ to: "/submitted/$attemptId", params: { attemptId }, replace: true });
            }
            return;
          }
          offset.current = res.serverNowMs - Date.now();
          setDeadlineMs((prev) => {
            if (res.deadlineMs - prev > 30_000 && !res.paused && !pausedRef.current) {
              const minutes = Math.round((res.deadlineMs - prev) / 60000);
              void speak(`Your teacher has given you ${minutes} extra ${minutes === 1 ? "minute" : "minutes"}.`, { interrupt: false });
              toast.success(`${minutes} extra minutes granted`);
            }
            return res.deadlineMs;
          });
          setPaused(res.paused);
        })
        .catch(() => undefined);
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [attemptId, flush, navigate, speak]);

  // Opening announcement, leaving warning and a last save when the tab is hidden.
  useEffect(() => {
    void speak(`${exam.title} has started. ${spokenRemaining(prevRemaining.current)}. ${describe(indexRef.current)} Say help at any time to hear the commands.`);
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (!finished.current) e.preventDefault();
    };
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("visibilitychange", onHide);
      setKeepListening(false);
      stopSpeaking();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard shortcuts mirror the voice commands.
  useEffect(() => {
    const map: Record<string, VoiceCommand> = {
      KeyR: { type: "read" }, KeyN: { type: "next" }, KeyP: { type: "previous" }, KeyT: { type: "time" }, KeyS: { type: "save" }, KeyB: { type: "bookmark" }, KeyH: { type: "help" }, KeyI: { type: "status" },
      Digit1: { type: "select", option: "A" }, Digit2: { type: "select", option: "B" }, Digit3: { type: "select", option: "C" }, Digit4: { type: "select", option: "D" },
    };
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code === "KeyW") {
        e.preventDefault();
        if (dictatingRef.current) stopDictation();
        else startDictation();
        return;
      }
      const command = map[e.code];
      if (!command) return;
      e.preventDefault();
      if (dictatingRef.current) return;
      handleCommand(command, "");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleCommand, startDictation, stopDictation]);

  if (!question) return null;
  const low = remaining <= 300;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <a href="#question" className="sr-only z-50 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to the question
      </a>
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <Logo className="hidden text-base sm:inline-flex" />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold sm:text-xl">{exam.title}</h1>
            <p className="text-sm text-muted-foreground">
              {isPractice ? "Practice set" : "Exam"} · {answeredCount} of {questions.length} answered
            </p>
          </div>
          <div role="timer" aria-label={`Time remaining: ${spokenRemaining(remaining)}`} className={cn("flex items-center gap-2 rounded-xl px-4 py-2 font-display text-2xl font-extrabold tabular-nums", low ? "bg-destructive text-destructive-foreground" : "bg-navy text-navy-foreground")}>
            <Clock aria-hidden="true" className="size-5" />
            <span aria-hidden="true">{formatClock(remaining)}</span>
            {paused && <span className="text-sm font-semibold">Paused</span>}
          </div>
          <Button type="button" onClick={askSubmit} disabled={submitting}>
            {submitting ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Send aria-hidden="true" />}
            Submit
          </Button>
        </div>
        <div className="h-1.5 bg-muted" role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount}>
          <div className="h-full bg-primary transition-all" style={{ width: `${(answeredCount / questions.length) * 100}%` }} />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section id="question" aria-labelledby="question-heading" className="min-w-0">
          {paused && (
            <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-warning bg-card p-4">
              <p className="text-lg font-semibold">The exam is paused and the clock has stopped. Answers cannot be changed until you resume.</p>
              <Button type="button" onClick={() => void togglePause(false)}>
                <Play aria-hidden="true" /> Resume
              </Button>
            </div>
          )}
          <div className="rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
              <span className="rounded-full bg-accent px-3 py-1 text-accent-foreground">{QUESTION_TYPE_LABEL[question.type] ?? "Question"}</span>
              <span className="rounded-full bg-muted px-3 py-1">
                {question.marks} {question.marks === 1 ? "mark" : "marks"}
              </span>
              <span className="rounded-full bg-muted px-3 py-1">{question.topic}</span>
              {current.bookmarked && (
                <span className="flex items-center gap-1 rounded-full bg-warning px-3 py-1 text-warning-foreground">
                  <BookmarkCheck aria-hidden="true" className="size-4" /> Bookmarked
                </span>
              )}
            </div>
            <h2 id="question-heading" ref={headingRef} tabIndex={-1} className="mt-4 text-2xl font-bold leading-snug sm:text-3xl">
              <span className="block text-base font-bold uppercase tracking-widest text-primary">
                Question {index + 1} of {questions.length}
              </span>
              {question.text}
            </h2>

            <div className="mt-6">
              {(question.type === "mcq" || question.type === "true_false") && (
                <div role="radiogroup" aria-labelledby="question-heading" className="grid gap-3">
                  {(question.type === "mcq" ? question.options : [{ key: "true", text: "True" }, { key: "false", text: "False" }]).map((o, n, list) => {
                    const on = current.text === o.key;
                    const letter = question.type === "mcq" ? o.key : n === 0 ? "T" : "F";
                    return (
                      <button
                        key={o.key}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        tabIndex={on || (!list.some((x) => x.key === current.text) && n === 0) ? 0 : -1}
                        disabled={paused}
                        onClick={() => selectOption(o.key)}
                        onKeyDown={(e) => {
                          const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
                          if (!delta) return;
                          e.preventDefault();
                          const sibling = e.currentTarget.parentElement?.children[(n + delta + list.length) % list.length];
                          if (sibling instanceof HTMLElement) sibling.focus();
                        }}
                        className={cn("flex min-h-16 items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left text-xl font-medium disabled:opacity-60", on ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background hover:border-primary")}
                      >
                        <span aria-hidden="true" className={cn("grid size-11 shrink-0 place-items-center rounded-xl text-lg font-bold", on ? "bg-primary text-primary-foreground" : "bg-muted")}>
                          {on ? <CheckCircle2 className="size-6" /> : letter}
                        </span>
                        <span>
                          {question.type === "mcq" && <span className="sr-only">Option {o.key}: </span>}
                          {o.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {question.type === "fill_blank" && (
                <div>
                  <label htmlFor="answer-box" className="mb-2 block text-lg font-semibold">
                    Your answer for the blank
                  </label>
                  <Input id="answer-box" className="h-14 text-xl" value={current.text} disabled={paused} autoComplete="off" onChange={(e) => update(question.id, { text: e.target.value })} onBlur={() => void flush()} />
                </div>
              )}
              {question.type === "descriptive" && (
                <div>
                  <label htmlFor="answer-box" className="mb-2 block text-lg font-semibold">
                    Your answer
                  </label>
                  <Textarea id="answer-box" rows={8} className="text-xl leading-relaxed" value={current.text} disabled={paused} onChange={(e) => update(question.id, { text: e.target.value })} onBlur={() => void flush()} />
                  <p className="mt-1.5 text-muted-foreground">{current.text.trim() ? current.text.trim().split(/\s+/).length : 0} words</p>
                </div>
              )}
              {(question.type === "fill_blank" || question.type === "descriptive") && (
                <Button type="button" variant={dictating ? "default" : "outline"} aria-pressed={dictating} disabled={paused} className={cn("mt-3", dictating && "animate-mic")} onClick={() => (dictating ? stopDictation() : startDictation())}>
                  <Mic aria-hidden="true" />
                  {dictating ? "Stop dictation" : "Dictate answer"}
                </Button>
              )}
              {dictating && (
                <p role="status" className="mt-2 font-semibold text-primary">
                  Dictation is on{listening ? " and listening" : ""}. Say “stop dictation” when you have finished.
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5">
              <Button type="button" variant="outline" onClick={() => void speak(describe(index), { force: true })}>
                <Volume2 aria-hidden="true" /> Read question
              </Button>
              <Button type="button" variant="outline" aria-pressed={current.bookmarked} onClick={() => update(question.id, { bookmarked: !current.bookmarked }, true)}>
                {current.bookmarked ? <BookmarkCheck aria-hidden="true" /> : <Bookmark aria-hidden="true" />}
                {current.bookmarked ? "Remove bookmark" : "Bookmark"}
              </Button>
              <Button type="button" variant="outline" disabled={!current.text || paused} onClick={() => update(question.id, { text: "" }, true)}>
                <Eraser aria-hidden="true" /> Clear answer
              </Button>
              <Button type="button" variant="outline" onClick={() => void flush().then((ok) => speak(ok ? "Answer saved." : "The answer could not be saved yet. I will keep trying."))}>
                <Save aria-hidden="true" /> Save answer
              </Button>
              {isPractice && (
                <Button type="button" variant="secondary" disabled={explaining} onClick={() => void explain()}>
                  {explaining ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Lightbulb aria-hidden="true" />}
                  Explain
                </Button>
              )}
              {exam.allowPause && !paused && (
                <Button type="button" variant="outline" onClick={() => void togglePause(true)}>
                  <Pause aria-hidden="true" /> Pause
                </Button>
              )}
              <p role="status" aria-live="polite" className={cn("ml-auto flex items-center gap-1.5 text-sm font-semibold", saveState === "error" ? "text-destructive" : "text-muted-foreground")}>
                {saveState === "saved" && (<><CheckCircle2 aria-hidden="true" className="size-4 text-success" /> All answers saved</>)}
                {saveState === "saving" && (<><Loader2 aria-hidden="true" className="size-4 animate-spin" /> Saving…</>)}
                {saveState === "unsaved" && "Saving shortly…"}
                {saveState === "error" && (<><CloudOff aria-hidden="true" className="size-4" /> Not saved yet. Retrying automatically.</>)}
              </p>
            </div>

            {explanation && (
              <div role="status" className="mt-5 rounded-2xl bg-secondary p-5 text-secondary-foreground">
                <h3 className="flex items-center gap-2 text-lg font-bold">
                  <Lightbulb aria-hidden="true" className="size-5" /> Explanation
                </h3>
                <p className="mt-2 text-lg">{explanation}</p>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center justify-between gap-3">
            <Button type="button" size="lg" variant="outline" disabled={index === 0} onClick={() => goTo(index - 1)}>
              <ChevronLeft aria-hidden="true" /> Previous
            </Button>
            {index < questions.length - 1 ? (
              <Button type="button" size="lg" onClick={() => goTo(index + 1)}>
                Next <ChevronRight aria-hidden="true" />
              </Button>
            ) : (
              <Button type="button" size="lg" onClick={askSubmit}>
                <Send aria-hidden="true" /> Review and submit
              </Button>
            )}
          </div>
        </section>

        <aside className="space-y-5">
          <nav aria-label="Question navigator" className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <h2 className="text-base font-bold">Questions</h2>
            <ol className="mt-3 grid grid-cols-5 gap-2">
              {questions.map((q, i) => {
                const a = answers[q.id];
                const answered = !!a?.text.trim();
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={i === index ? "true" : undefined}
                      aria-label={`Question ${i + 1}, ${answered ? "answered" : "not answered"}${a?.bookmarked ? ", bookmarked" : ""}`}
                      className={cn(
                        "relative grid h-12 w-full place-items-center rounded-xl border-2 text-base font-bold",
                        answered ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background",
                        i === index && "ring-3 ring-ring ring-offset-2 ring-offset-card",
                      )}
                    >
                      {i + 1}
                      {a?.bookmarked && <Bookmark aria-hidden="true" className="absolute -right-1.5 -top-1.5 size-4 fill-warning text-warning" />}
                    </button>
                  </li>
                );
              })}
            </ol>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              <li>
                <span aria-hidden="true" className="mr-2 inline-block size-3 rounded-sm bg-primary align-middle" />
                Filled: answered
              </li>
              <li>
                <span aria-hidden="true" className="mr-2 inline-block size-3 rounded-sm border-2 border-border align-middle" />
                Outlined: not answered
              </li>
            </ul>
          </nav>
          <VoicePanel placeholder="For example: select option B" />
          <section aria-labelledby="keys-heading" className="rounded-2xl border border-border bg-card p-4 shadow-soft">
            <h2 id="keys-heading" className="text-base font-bold">
              Keyboard shortcuts
            </h2>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
              {[
                ["Alt + V", "Microphone on or off"], ["Alt + R", "Read question"], ["Alt + N / P", "Next or previous"], ["Alt + 1–4", "Select option A–D"],
                ["Alt + W", "Dictate answer"], ["Alt + S", "Save answer"], ["Alt + B", "Bookmark"], ["Alt + T", "Time remaining"], ["Alt + I", "Progress"], ["Alt + H", "Help"], ["Escape", "Stop speaking"],
              ].map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="font-mono font-bold">{k}</dt>
                  <dd className="text-muted-foreground">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </main>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Submit {isPractice ? "practice set" : "exam"}?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              You answered {answeredCount} of {questions.length} questions{questions.length - answeredCount > 0 ? `, so ${questions.length - answeredCount} will be left blank` : ""}. After submitting you cannot change your answers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Go back to the exam</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                void submit(false);
              }}
            >
              Yes, submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
