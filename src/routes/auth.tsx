import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, LogIn } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { AuthLayout } from "@/components/auth-layout";
import { fieldErrors, TextField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { usePageSummary, useVoice } from "@/components/voice-provider";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in – DRISHTI" },
      { name: "description", content: "Sign in to DRISHTI, the accessible exam portal, with spoken guidance for every step." },
      { property: "og:title", content: "Sign in – DRISHTI" },
      { property: "og:description", content: "Sign in to DRISHTI, the accessible exam portal, with spoken guidance for every step." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({ email: z.string().trim().email("Enter a valid email address"), password: z.string().min(1, "Enter your password") });

const GUIDE =
  "Sign in page. There are two fields: email address, then password. Press Tab to move between them and Enter to sign in. " +
  "If you forgot your password, the forgot password link follows the sign in button. New students and teachers can create an account from the link at the end of the page.";

const DEMO = [
  { label: "Student", email: "student@drishti.demo", password: "Drishti@Stud1" },
  { label: "Teacher", email: "teacher@drishti.demo", password: "Drishti@Teach1" },
  { label: "Administrator", email: "admin@drishti.demo", password: "Drishti@Admin1" },
];

function AuthPage() {
  const navigate = useNavigate();
  const { speak } = useVoice();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  usePageSummary(GUIDE);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);

  const signIn = async (credentials: { email: string; password: string }) => {
    const parsed = schema.safeParse(credentials);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error.issues);
      setErrors(errs);
      void speak(`Please fix: ${Object.values(errs).join(". ")}`);
      return;
    }
    setErrors({});
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setBusy(false);
    if (error) {
      const message = error.message.toLowerCase().includes("confirm") ? "Your email address is not confirmed yet. Open the confirmation link we emailed you, then sign in." : "The email or password is not correct. Please try again.";
      setErrors({ form: message });
      void speak(message);
      return;
    }
    void speak("Signed in. Opening your dashboard.");
    void navigate({ to: "/dashboard", replace: true });
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void signIn({ email, password });
  };

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Welcome back. Sign in to continue to your exams."
      guide={GUIDE}
      footer={
        <p>
          New to DRISHTI?{" "}
          <Link to="/register" className="font-semibold text-primary underline underline-offset-4">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {errors["form"] && (
          <p role="alert" className="rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive">
            {errors["form"]}
          </p>
        )}
        <TextField label="Email address" type="email" autoComplete="email" required spoken value={email} onChange={(e) => setEmail(e.target.value)} error={errors["email"]} />
        <TextField label="Password" type="password" autoComplete="current-password" required spoken value={password} onChange={(e) => setPassword(e.target.value)} error={errors["password"]} />
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : <LogIn aria-hidden="true" />}
          {busy ? "Signing in…" : "Sign in"}
        </Button>
        <p>
          <Link to="/forgot-password" className="font-semibold text-primary underline underline-offset-4">
            Forgot your password?
          </Link>
        </p>
      </form>

      <section aria-labelledby="demo-heading" className="mt-8 rounded-2xl border border-border bg-card p-4">
        <h2 id="demo-heading" className="text-base font-bold">
          Demo accounts
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">Sign in with one press to explore each role.</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {DEMO.map((d) => (
            <Button key={d.label} type="button" variant="outline" disabled={busy} onClick={() => void signIn(d)}>
              {d.label}
            </Button>
          ))}
        </div>
      </section>
    </AuthLayout>
  );
}
