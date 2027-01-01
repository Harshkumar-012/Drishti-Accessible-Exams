import {
  createFileRoute,
  Link,
  useNavigate,
} from "@tanstack/react-router";

import { Loader2, LogIn } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { z } from "zod";

import { fieldErrors } from "@/components/form-field";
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
} from "@/lib/voice-commands";

import { supabase } from "@/integrations/supabase/client";
import { getMe } from "@/lib/account.functions";

export const Route = createFileRoute("/auth")({
  validateSearch: (
    s: Record<string, unknown>
  ): {
    role: "student" | "teacher" | "admin";
    demo?: boolean;
  } => ({
    role:
      s.role === "teacher" || s.role === "admin"
        ? s.role
        : "student",

    demo:
      s.role !== "admin" &&
      (s.demo === true || s.demo === "true"),
  }),

  head: () => ({
    meta: [
      { title: "Sign in – स्वरlekh" },
      {
        name: "description",
        content: "Sign in to the स्वरlekh accessible exam portal.",
      },
    ],
  }),

  component: AuthPage,
});

const schema = z.object({
  email: z.string().trim().min(1, "Enter your login ID"),
  password: z.string().min(1, "Enter your password"),
});

const GUIDE =
  "Sign in using your provided login credentials. Press Tab to move between fields.";

function AuthPage() {
  const navigate = useNavigate();

  const { role, demo } = Route.useSearch();
  const { speak, pick, captureNext } = useVoice();

  const isDemo = demo && role !== "admin";

  const [email, setEmail] = useState(
    isDemo ? "12345" : ""
  );

  const [password, setPassword] = useState(
    isDemo ? "12345678" : ""
  );

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  const [busy, setBusy] = useState(false);

  usePageSummary(GUIDE);

  const latest = useRef({ email, password });
  latest.current = { email, password };

  const roleName =
    role === "admin"
      ? "Administrator"
      : role === "teacher"
      ? "Teacher"
      : "Student";

  const loginLabel =
    role === "admin"
      ? "Email"
      : role === "teacher"
      ? "Teacher ID"
      : "Roll Number";

  const loginPlaceholder =
    role === "admin"
      ? "Enter your email"
      : role === "teacher"
      ? "Enter your teacher ID"
      : "Enter your roll number";

  const signIn = async (credentials: {
    email: string;
    password: string;
  }) => {
    if (busy) return;

    const parsed = schema.safeParse(credentials);

    if (!parsed.success) {
      const errs = fieldErrors(parsed.error.issues);
      setErrors(errs);
      return;
    }

    setErrors({});
    setBusy(true);

    const identifier = parsed.data.email.trim().toLowerCase();

    // Keep the existing Supabase account emails unchanged.
    const loginEmail =
  role === "admin"
    ? identifier
    : `${role}.${identifier}@accounts.svarlekh.com`;

    try {
      const { error } =
        await supabase.auth.signInWithPassword({
          email: loginEmail,
          password: parsed.data.password,
        });

      if (error) {
        const message =
          role === "admin"
            ? "Invalid email or password."
            : `Invalid ${loginLabel.toLowerCase()} or password.`;

        setErrors({ form: message });
        void speak(message);
        return;
      }

      try {
        const me = await getMe();

        if (me.role !== role || me.suspended) {
          await supabase.auth.signOut();

          setErrors({
            form: "This account does not have access to the selected role.",
          });

          return;
        }
      } catch {
        await supabase.auth.signOut();

        setErrors({
          form: "Could not verify your account. Contact your administrator.",
        });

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
    } catch {
      setErrors({
        form: "Unable to sign in. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  useVoiceHandler((command) => {
    switch (command.type) {
      case "enter_email":
        document.getElementById("login-email")?.focus();

        captureNext(
          (heard) => {
            setEmail(normalizeSpokenEmail(heard));
          },
          {
            lang: "en-IN",
            onCancel: () => void speak("Cancelled."),
          }
        );

        void speak(`Say your ${loginLabel} now.`);
        return true;

      case "enter_password":
        document.getElementById("login-password")?.focus();

        captureNext(
          (heard) => {
            setPassword(normalizeSpokenSecret(heard));

            void speak(
              "Password entered. Say login to sign in."
            );
          },
          {
            secret: true,
            lang: "en-IN",
            onCancel: () => void speak("Cancelled."),
          }
        );

        void speak(
          "Type your password for privacy, or speak it if nobody can overhear you."
        );

        return true;

      case "login":
        void signIn(latest.current);
        return true;

      case "open_login":
        void speak(
          "You are on the sign in page. Say enter username to begin."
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
    <main
      id="main"
      className="min-h-screen flex items-center justify-center
        bg-gradient-to-br from-[#1b193f] via-[#392080]
        to-[#6524d5] px-4 py-8"
    >
      <div
        className="w-full max-w-[480px] rounded-2xl
          border border-white/10 bg-[#222039]
          p-8 sm:p-10 text-white shadow-2xl"
      >
        <header className="text-center mb-8">
          <img
            src="/svarlekh.webp"
            alt=""
            className="mx-auto mb-4 h-24 w-auto rounded-xl object-contain"
          />

          {/* <p className="mb-4 text-3xl font-bold text-purple-200">
            <span lang="hi">स्वर</span><span lang="en">lekh</span>
          </p> */}

          <h1 className="text-3xl font-bold">
            {isDemo ? "Demo " : ""}{roleName} Sign In
          </h1>

          <p className="mt-2 text-base text-gray-300">
            Welcome to the platform
          </p>
        </header>

        <form
          onSubmit={onSubmit}
          noValidate
          className="space-y-5"
        >
          {errors.form && (
            <p role="alert" className="text-sm text-red-300">
              {errors.form}
            </p>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-lg font-semibold"
            >
              {loginLabel} <span className="text-red-400">*</span>
            </label>

            <input
              id="login-email"
              type={role === "admin" ? "email" : "text"}
              autoComplete="username"
              placeholder={loginPlaceholder}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-14 rounded-xl bg-[#f9f9f9]
                px-4 text-base text-slate-900
                placeholder:text-slate-600
                focus:outline-none focus:ring-2 focus:ring-purple-400"
            />

            {errors.email && (
              <p className="mt-1 text-sm text-red-300" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-2 block text-lg font-semibold"
            >
              Password <span className="text-red-400">*</span>
            </label>

            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-14 rounded-xl bg-[#f9f9f9]
                px-4 text-base text-slate-900
                placeholder:text-slate-600
                focus:outline-none focus:ring-2 focus:ring-purple-400"
            />

            {errors.password && (
              <p className="mt-1 text-sm text-red-300" role="alert">
                {errors.password}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={busy}
            className="w-full h-16 rounded-xl
              bg-gradient-to-r from-[#a45bff] to-[#7535ef]
              text-white text-lg font-semibold
              hover:opacity-90"
          >
            {busy ? (
              <Loader2 className="animate-spin" aria-hidden="true" />
            ) : (
              <LogIn aria-hidden="true" />
            )}

            {busy ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Contact your administrator for login credentials.
        </p>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-purple-300 underline hover:text-white"
          >
            Back to role selection
          </Link>
        </div>
      </div>
    </main>
  );
}