import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Loader2, LogIn } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { z } from "zod";
import { AuthLayout } from "@/components/auth-layout";
import { fieldErrors, TextField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  usePageSummary,
  useVoice,
  useVoiceHandler,
} from "@/components/voice-provider";
import {
  LOGIN_HELP,
  LOGIN_HELP_HI,
  normalizeSpokenEmail,
  normalizeSpokenSecret,
  spellOut,
} from "@/lib/voice-commands";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in – DRISHTI" },
      {
        name: "description",
        content:
          "Sign in to DRISHTI, the accessible exam portal, with spoken guidance for every step.",
      },
      { property: "og:title", content: "Sign in – DRISHTI" },
      {
        property: "og:description",
        content:
          "Sign in to DRISHTI, the accessible exam portal, with spoken guidance for every step.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

const GUIDE =
  "Sign in page. There are two fields: email address, then password. Press Tab to move between them and Enter to sign in. " +
  "If you forgot your password, the forgot password link follows the sign in button. New students and teachers can create an account from the link at the end of the page. To sign in by voice, turn on voice mode, say enter username, then say your email address. Then say enter password, and finally say login.";

function AuthPage() {
  const navigate = useNavigate();
  const { speak, pick, captureNext } = useVoice();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  usePageSummary(GUIDE);

  const latest = useRef({ email, password });
  latest.current = { email, password };

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        void navigate({
          to: "/dashboard",
          replace: true,
        });
      }
    });
  }, [navigate]);

  const signIn = async (credentials: {
    email: string;
    password: string;
  }) => {
    const parsed = schema.safeParse(credentials);

    if (!parsed.success) {
      const errs = fieldErrors(parsed.error.issues);
      setErrors(errs);

      void speak(`Please fix: ${Object.values(errs).join(". ")}`);
      return;
    }

    setErrors({});
    setBusy(true);

    const { error } = await supabase.auth.signInWithPassword(
      parsed.data
    );

    setBusy(false);

    if (error) {
      const message = error.message.toLowerCase().includes("confirm")
        ? "Your email address is not confirmed yet. Open the confirmation link we emailed you, then sign in."
        : "The email or password is not correct. Please try again.";

      setErrors({ form: message });
      void speak(message);
      return;
    }

    void speak(
      pick(
        "Signed in. Opening your dashboard.",
        "साइन इन हो गया। आपका डैशबोर्ड खुल रहा है।"
      )
    );

    void navigate({
      to: "/dashboard",
      replace: true,
    });
  };

  useVoiceHandler((command) => {
    const cancelled = () =>
      void speak(pick("Cancelled.", "रद्द किया गया।"));

    switch (command.type) {
      case "enter_email":
        document.getElementById("login-email")?.focus();

        captureNext(
          (heard) => {
            const value = normalizeSpokenEmail(heard);
            setEmail(value);

            void speak(
              pick(
                `Email entered: ${spellOut(value)}. Say enter password to continue, or enter username to try again.`,
                `ईमेल दर्ज हुआ: ${spellOut(value)}। आगे बढ़ने के लिए पासवर्ड दर्ज करें बोलें, या दोबारा कोशिश के लिए यूज़रनेम दर्ज करें बोलें।`
              )
            );
          },
          {
            lang: "en-IN",
            onCancel: cancelled,
          }
        );

        void speak(
          pick(
            "Say your email address now, for example: student at example dot com. Or type it.",
            "अब अपना ईमेल पता बोलें, जैसे: student at example dot com। या टाइप करें।"
          )
        );

        return true;

      case "enter_password":
        document.getElementById("login-password")?.focus();

        captureNext(
          (heard) => {
            // Password is never spoken back or logged.
            setPassword(normalizeSpokenSecret(heard));

            void speak(
              pick(
                "Password entered. I will not repeat it. Say login to sign in.",
                "पासवर्ड दर्ज हो गया। मैं इसे नहीं दोहराऊंगी। साइन इन करने के लिए लॉगिन करें बोलें।"
              )
            );
          },
          {
            secret: true,
            lang: "en-IN",
            onCancel: cancelled,
          }
        );

        void speak(
          pick(
            "Password. Typing it is the most private way. If nobody can overhear you, say it now, and say capital before a capital letter. I will never repeat or show it. Say cancel to skip.",
            "पासवर्ड। टाइप करना सबसे सुरक्षित तरीका है। अगर कोई सुन नहीं रहा, तो अभी बोलें, और बड़े अक्षर से पहले capital बोलें। मैं इसे कभी नहीं दोहराऊंगी या दिखाऊंगी। छोड़ने के लिए रद्द करें बोलें।"
          )
        );

        return true;

      case "login":
        void signIn(latest.current);
        return true;

      case "open_login":
        void speak(
          pick(
            "You are on the sign in page. Say enter username to begin.",
            "आप साइन इन पेज पर हैं। शुरू करने के लिए यूज़रनेम दर्ज करें बोलें।"
          )
        );
        return true;

      case "help":
        void speak(pick(LOGIN_HELP, LOGIN_HELP_HI));
        return true;

      default:
        return false;
    }
  });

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
          <Link
            to="/register"
            className="font-semibold text-primary underline underline-offset-4"
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {errors["form"] && (
          <p
            role="alert"
            className="rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive"
          >
            {errors["form"]}
          </p>
        )}

        <TextField
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          required
          spoken
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors["email"]}
        />

        <TextField
          id="login-password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          spoken
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors["password"]}
        />

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={busy}
        >
          {busy ? (
            <Loader2 aria-hidden="true" className="animate-spin" />
          ) : (
            <LogIn aria-hidden="true" />
          )}

          {busy ? "Signing in…" : "Sign in"}
        </Button>

        <p>
          <Link
            to="/forgot-password"
            className="font-semibold text-primary underline underline-offset-4"
          >
            Forgot your password?
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}