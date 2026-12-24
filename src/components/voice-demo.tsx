import { CheckCircle2, Play } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MicButton, VoicePanel } from "./voice-panel";
import { useVoice, useVoiceHandler } from "./voice-provider";

const DEMO = [
  { text: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"] },
  { text: "How many days are there in a leap year?", options: ["364", "365", "366", "367"] },
];
const LETTERS = ["A", "B", "C", "D"];

/** A working miniature of the exam screen: the same voice commands, on two sample questions. */
export function VoiceDemo() {
  const { speak } = useVoice();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<number, string>>({});
  const q = DEMO[index] ?? DEMO[0]!;

  const read = (i = index) => {
    const item = DEMO[i] ?? DEMO[0]!;
    void speak(`Question ${i + 1} of ${DEMO.length}. ${item.text} ${item.options.map((o, n) => `Option ${LETTERS[n]}: ${o}.`).join(" ")}`, { force: true });
  };
  const go = (i: number) => {
    if (i < 0 || i >= DEMO.length) {
      void speak(i < 0 ? "This is the first question." : "This is the last question.", { force: true });
      return;
    }
    setIndex(i);
    read(i);
  };
  const select = (letter: string) => {
    const n = LETTERS.indexOf(letter);
    const option = q.options[n];
    if (!option) return;
    setPicked((p) => ({ ...p, [index]: letter }));
    void speak(`Option ${letter}, ${option}, selected.`, { force: true });
  };

  useVoiceHandler((command) => {
    switch (command.type) {
      case "read":
      case "read_options":
      case "start":
        read();
        return true;
      case "next":
        go(index + 1);
        return true;
      case "previous":
        go(index - 1);
        return true;
      case "goto":
        go(command.number - 1);
        return true;
      case "select":
        if (LETTERS.includes(command.option)) select(command.option);
        else void speak("Say select option A, B, C or D.", { force: true });
        return true;
      case "help":
        void speak("In this demonstration you can say: read question, select option B, next question, and previous question.", { force: true });
        return true;
      default:
        return false;
    }
  });

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-8">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">
          Question {index + 1} of {DEMO.length}
        </p>
        <h3 className="mt-2 text-2xl font-bold">{q.text}</h3>
        <div role="radiogroup" aria-label="Answer options" className="mt-5 grid gap-3">
          {q.options.map((o, n) => {
            const letter = LETTERS[n] ?? "A";
            const on = picked[index] === letter;
            return (
              <button
                key={o}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => select(letter)}
                className={cn("flex min-h-14 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-lg font-medium", on ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background hover:border-primary")}
              >
                <span aria-hidden="true" className={cn("grid size-9 shrink-0 place-items-center rounded-lg font-bold", on ? "bg-primary text-primary-foreground" : "bg-muted")}>
                  {on ? <CheckCircle2 className="size-5" /> : letter}
                </span>
                <span>
                  <span className="sr-only">Option {letter}: </span>
                  {o}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button type="button" size="lg" onClick={() => read()}>
            <Play aria-hidden="true" />
            Hear the question
          </Button>
          <Button type="button" size="lg" variant="outline" onClick={() => go(index - 1)}>
            Previous
          </Button>
          <Button type="button" size="lg" variant="outline" onClick={() => go(index + 1)}>
            Next
          </Button>
        </div>
      </div>
      <div className="space-y-4">
        <div className="rounded-3xl bg-navy p-6 text-navy-foreground">
          <h3 className="text-lg font-bold">Try saying</h3>
          <ul className="mt-3 space-y-2 text-base">
            {["Read question", "Select option B", "Next question", "Previous question"].map((c) => (
              <li key={c} className="rounded-lg border border-navy-foreground/30 px-3 py-2 font-medium">
                “{c}”
              </li>
            ))}
          </ul>
          <MicButton className="mt-4 w-full border-navy-foreground/60 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground" />
        </div>
        <VoicePanel placeholder="Or type: select option B" />
      </div>
    </div>
  );
}
