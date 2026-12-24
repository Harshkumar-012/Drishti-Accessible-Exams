import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Accessibility, ArrowRight, AudioLines, BarChart3, Contrast, ScanText, Ear, GraduationCap, Keyboard, ListChecks, Mic, MonitorSmartphone, Presentation, ShieldCheck, Sparkles, Timer, UserCheck, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/ui-bits";
import { VoiceDemo } from "@/components/voice-demo";
import { useVoice } from "@/components/voice-provider";
import { supabase } from "@/integrations/supabase/client";
import { getPublicInfo } from "@/lib/account.functions";

const infoQuery = queryOptions({ queryKey: ["public-info"], queryFn: () => getPublicInfo(), staleTime: 60_000 });

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DRISHTI – AI Accessible Exam Portal for Blind and Visually Impaired Students" },
      { name: "description", content: "Every student deserves an equal opportunity. DRISHTI lets blind and visually impaired students take online exams independently with voice commands, text-to-speech and full keyboard access." },
      { property: "og:title", content: "DRISHTI – AI Accessible Exam Portal" },
      { property: "og:description", content: "Take online exams independently with voice commands, text-to-speech, dictated answers and full screen-reader support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(infoQuery),
  component: Landing,
});

const STEPS = [
  { icon: UserCheck, title: "Sign in with spoken guidance", text: "Every field is announced. Choose your voice speed, language and text size once and DRISHTI remembers them." },
  { icon: Ear, title: "Listen to each question", text: "Questions and options are read aloud automatically. Say “repeat question” as often as you like." },
  { icon: Mic, title: "Answer by voice or keyboard", text: "Say “select option B”, or dictate a written answer. Every answer is saved the moment you give it." },
  { icon: ListChecks, title: "Review and submit yourself", text: "Hear how many questions are answered, jump to any question by number, then confirm and submit." },
];

const FEATURES = [
  { icon: AudioLines, title: "Complete voice control", text: "Start, navigate, answer, bookmark, check the time and submit using spoken commands." },
  { icon: Volume2, title: "Adjustable speech", text: "Change speed, pitch, volume and voice. Interrupt speech at any moment with Escape." },
  { icon: Keyboard, title: "Keyboard only, no traps", text: "Every control is reachable with Tab, with visible focus and single-key exam shortcuts." },
  { icon: ScanText, title: "Screen reader and braille ready", text: "Semantic pages, live announcements and plain-text questions that refreshable braille displays can show." },
  { icon: Contrast, title: "High contrast and large text", text: "Light, dark and high-contrast themes, text up to 200 percent, and wider letter spacing." },
  { icon: Timer, title: "Spoken timer warnings", text: "Announcements at 15, 5 and 1 minute, plus approved extra time applied automatically." },
  { icon: ShieldCheck, title: "Fair and private", text: "Timing and marking happen on the server. No camera is required and assistive technology is never penalised." },
  { icon: Sparkles, title: "AI that respects exam rules", text: "Explanations and study advice in practice mode only. During a real exam the AI gives no hints." },
  { icon: MonitorSmartphone, title: "Phone, tablet and desktop", text: "The same accessible experience on any screen size." },
];

function Landing() {
  const { data } = useSuspenseQuery(infoQuery);
  const { speak } = useVoice();
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data: s }) => setSignedIn(!!s.session));
  }, []);

  const stats = [
    { value: data.stats.students, label: "Students registered" },
    { value: data.stats.teachers, label: "Teachers" },
    { value: data.stats.exams, label: "Exams and practice sets" },
    { value: data.stats.attempts, label: "Exams completed" },
    { value: data.stats.answers, label: "Answers recorded" },
  ];

  return (
    <div className="bg-background">
      <a href="#main" className="sr-only z-50 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3">
        Skip to main content
      </a>
      <div className="bg-hero text-navy-foreground">
        <header className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <Logo onDark />
          <nav aria-label="Main" className="flex items-center gap-2">
            {signedIn ? (
              <Button asChild variant="onNavy">
                <Link to="/dashboard">Open dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" className="text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground">
                  <Link to="/auth">Sign in</Link>
                </Button>
                <Button asChild variant="onNavy" className="hidden sm:inline-flex">
                  <Link to="/register">Create account</Link>
                </Button>
              </>
            )}
          </nav>
        </header>

        <main id="main">
          <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-28 lg:pt-16">
            <div className="animate-rise">
              <p className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/40 px-4 py-1.5 text-sm font-semibold">
                <Accessibility aria-hidden="true" className="size-4" />
                AI Accessible Exam Portal
              </p>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] sm:text-6xl">Every student deserves an equal opportunity.</h1>
              <p className="mt-5 max-w-xl text-lg text-navy-foreground/90 sm:text-xl">
                DRISHTI lets blind and visually impaired students sit online exams on their own: listen to the question, answer by voice, and submit without sighted help.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" variant="onNavy">
                  <Link to={signedIn ? "/dashboard" : "/register"}>
                    {signedIn ? "Open dashboard" : "Get started free"}
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outlineNavy">
                  <a href="#demo">Try the voice demo</a>
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="outlineNavy"
                  onClick={() =>
                    void speak(
                      "Welcome to DRISHTI, the accessible exam portal. Every student deserves an equal opportunity. Here you can take exams by voice, keyboard or screen reader. Press Tab to reach the Get started button, or the Sign in link at the top of the page.",
                      { force: true },
                    )
                  }
                >
                  <Volume2 aria-hidden="true" />
                  Read this page aloud
                </Button>
              </div>
            </div>

            <div aria-hidden="true" className="animate-rise rounded-3xl border border-navy-foreground/20 bg-navy-foreground/10 p-5 backdrop-blur-sm sm:p-7">
              <div className="flex items-center justify-between text-sm font-semibold">
                <span>General Science · Question 3 of 8</span>
                <span className="rounded-full bg-navy-foreground px-3 py-1 text-navy">24:10 left</span>
              </div>
              <p className="mt-4 text-xl font-bold">Which gas is released when zinc reacts with dilute hydrochloric acid?</p>
              <div className="mt-4 grid gap-2">
                {["Oxygen", "Chlorine", "Hydrogen", "Carbon dioxide"].map((o, i) => (
                  <div key={o} className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${i === 2 ? "border-navy-foreground bg-navy-foreground text-navy" : "border-navy-foreground/30"}`}>
                    <span className="font-bold">{"ABCD"[i]}</span>
                    {o}
                  </div>
                ))}
              </div>
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-navy-foreground/30 px-4 py-3">
                <span className="grid size-10 place-items-center rounded-full bg-navy-foreground text-navy">
                  <Mic className="size-5" />
                </span>
                <span className="font-medium">“Select option C” · “Next question”</span>
              </div>
            </div>
          </section>
        </main>
      </div>

      <section aria-labelledby="stats-heading" className="mx-auto -mt-10 max-w-7xl px-5 sm:px-8">
        <h2 id="stats-heading" className="sr-only">
          Platform statistics
        </h2>
        <dl className="grid grid-cols-2 gap-3 rounded-3xl border border-border bg-card p-5 shadow-soft sm:grid-cols-5 sm:p-7">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse text-center">
              <dt className="text-sm font-medium text-muted-foreground">{s.label}</dt>
              <dd className="font-display text-3xl font-extrabold text-primary sm:text-4xl">{s.value.toLocaleString("en-IN")}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-center text-sm text-muted-foreground">Live figures from this platform.</p>
      </section>

      <section aria-labelledby="intro-heading" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-primary">Why DRISHTI</p>
            <h2 id="intro-heading" className="mt-2 text-3xl font-extrabold sm:text-4xl">
              An exam hall where sight is not required
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Most online exams assume the student can see the screen. Blind students are then given a scribe, who reads the paper and writes for them, which costs them privacy, pace and independence.
            </p>
            <p className="mt-4 text-lg text-muted-foreground">
              Drishti means vision. The portal reads every question aloud, understands spoken answers, and keeps the student informed about time and progress, so the result reflects what they know and nothing else.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {[
              { title: "Independence", text: "No scribe or reader is needed at any step, from sign-in to submission." },
              { title: "Equal time", text: "Approved extra time is added automatically and enforced by the server." },
              { title: "Privacy", text: "Answers stay between the student and the examiner. No camera is required." },
              { title: "Confidence", text: "Practice sets with spoken explanations build familiarity before the real exam." },
            ].map((b) => (
              <li key={b.title} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
                <h3 className="text-lg font-bold">{b.title}</h3>
                <p className="mt-1 text-muted-foreground">{b.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="how-heading" className="bg-secondary">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-sm font-bold uppercase tracking-widest text-primary">How it works</p>
          <h2 id="how-heading" className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Four steps, all of them possible without seeing the screen
          </h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-2xl bg-card p-6 shadow-soft">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="grid size-11 place-items-center rounded-xl bg-brand text-primary-foreground">
                    <s.icon className="size-5" />
                  </span>
                  <span className="font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Step {i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="demo" aria-labelledby="demo-heading" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">Voice examination demonstration</p>
        <h2 id="demo-heading" className="mt-2 text-3xl font-extrabold sm:text-4xl">
          Try it now, no account needed
        </h2>
        <p className="mt-3 max-w-2xl text-lg text-muted-foreground">This is the real exam voice engine on two sample questions. Turn on the microphone and speak, or type a command if your browser has no speech recognition.</p>
        <div className="mt-8">
          <VoiceDemo />
        </div>
      </section>

      <section aria-labelledby="features-heading" className="bg-navy text-navy-foreground">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-sm font-bold uppercase tracking-widest text-navy-foreground/80">Accessibility features</p>
          <h2 id="features-heading" className="mt-2 text-3xl font-extrabold sm:text-4xl">
            Built to WCAG 2.2 AA principles from the first line
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-2xl border border-navy-foreground/25 p-6">
                <f.icon aria-hidden="true" className="size-7" />
                <h3 className="mt-3 text-lg font-bold">{f.title}</h3>
                <p className="mt-1 text-navy-foreground/85">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="roles-heading" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <h2 id="roles-heading" className="text-3xl font-extrabold sm:text-4xl">
          For students and for teachers
        </h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <article className="rounded-3xl border border-border bg-card p-7 shadow-soft">
            <GraduationCap aria-hidden="true" className="size-9 text-primary" />
            <h3 className="mt-3 text-2xl font-bold">Students</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-lg text-muted-foreground">
              <li>Hear your dashboard, exams and results read aloud.</li>
              <li>Answer multiple-choice, true or false, fill-in-the-blank and written questions by voice.</li>
              <li>Practise with AI explanations and get advice on your weak topics.</li>
              <li>Hear your marks and download a plain-text result report.</li>
            </ul>
            <Button asChild size="lg" className="mt-6">
              <Link to="/register">Register as a student</Link>
            </Button>
          </article>
          <article className="rounded-3xl border border-border bg-card p-7 shadow-soft">
            <Presentation aria-hidden="true" className="size-9 text-primary" />
            <h3 className="mt-3 text-2xl font-bold">Teachers</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-lg text-muted-foreground">
              <li>Create and schedule exams with marks, negative marking and time limits.</li>
              <li>Generate question sets with AI or upload an existing question paper.</li>
              <li>Watch live progress and grant extra time during an exam.</li>
              <li>Review written answers with AI suggestions, then publish results and reports.</li>
            </ul>
            <Button asChild size="lg" variant="outline" className="mt-6">
              <Link to="/register">Register as a teacher</Link>
            </Button>
          </article>
        </div>
      </section>

      <section aria-labelledby="cta-heading" className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24">
        <div className="rounded-3xl bg-hero px-6 py-12 text-center text-navy-foreground sm:px-12 sm:py-16">
          <BarChart3 aria-hidden="true" className="mx-auto size-10" />
          <h2 id="cta-heading" className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold sm:text-4xl">
            Give every student the same exam, and the same chance
          </h2>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="onNavy">
              <Link to="/register">Create a free account</Link>
            </Button>
            <Button asChild size="lg" variant="outlineNavy">
              <Link to="/auth">Sign in</Link>
            </Button>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <div>
            <Logo />
            <p className="mt-2 text-muted-foreground">Every student deserves an equal opportunity.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
            <Link to="/auth" className="underline underline-offset-4">
              Sign in
            </Link>
            <Link to="/register" className="underline underline-offset-4">
              Create account
            </Link>
            <a href="#demo" className="underline underline-offset-4">
              Voice demo
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
