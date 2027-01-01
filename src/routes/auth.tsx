import {
  createFileRoute,
  Link,
  useNavigate,
} from "@tanstack/react-router";

import { Loader2, LogIn } from "lucide-react";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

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
  normalizeSpokenSecret,
} from "@/lib/voice-commands";

import { supabase } from "@/integrations/supabase/client";
import { getMe } from "@/lib/account.functions";

// ==========================================
// ROLL NUMBER NORMALIZATION
// ==========================================

function normalizeRollNumber(heard: string): string {
  const digits: Record<string, string> = {
    zero: "0",
    oh: "0",
    one: "1",
    two: "2",
    three: "3",
    four: "4",
    five: "5",
    six: "6",
    seven: "7",
    eight: "8",
    nine: "9",
    shunya: "0",
    ek: "1",
    do: "2",
    teen: "3",
    char: "4",
    chaar: "4",
    panch: "5",
    paanch: "5",
    chhe: "6",
    chhah: "6",
    saat: "7",
    sat: "7",
    aath: "8",
    aathh: "8",
    nau: "9",
  };

  return heard
    .toLowerCase()
    .replace(/\broll\s*(number|no)?\b/g, "")
    .replace(
      /\b(zero|oh|one|two|three|four|five|six|seven|eight|nine|shunya|ek|do|teen|char|chaar|panch|paanch|chhe|chhah|saat|sat|aath|aathh|nau)\b/g,
      (word) => digits[word] ?? word,
    )
    .replace(/[^0-9]/g, "");
}

// ==========================================
// ROUTE
// ==========================================

export const Route = createFileRoute("/auth")({
  validateSearch: (
    s: Record<string, unknown>,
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
      {
        title: "Sign in – स्वरlekh",
      },
      {
        name: "description",
        content:
          "Sign in to the स्वरlekh accessible exam portal.",
      },
    ],
  }),

  component: AuthPage,
});

// ==========================================
// VALIDATION
// ==========================================

const schema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your login ID"),

  password: z
    .string()
    .min(1, "Enter your password"),
});

// ==========================================
// AUTH PAGE
// ==========================================

function AuthPage() {
  const navigate = useNavigate();

  const { role, demo } = Route.useSearch();

  const {
    speak,
    pick,
    captureNext,
    listening,
    setKeepListening,
  } = useVoice();

  const isDemo = demo && role !== "admin";

  // ========================================
  // STATES
  // ========================================

  const [email, setEmail] = useState(
    isDemo ? "12345" : "",
  );

  const [password, setPassword] = useState(
    isDemo ? "12345678" : "",
  );

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const [busy, setBusy] = useState(false);

  // ========================================
  // REFS
  // ========================================

  const latest = useRef({
    email,
    password,
  });

  latest.current = {
    email,
    password,
  };

  const cancelCapture =
    useRef<(() => void) | null>(null);

  const flowStarted = useRef(false);
  const mounted = useRef(false);
  const signingIn = useRef(false);
  const flowId = useRef(0);

  // ========================================
  // ROLE DETAILS
  // ========================================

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

  // ========================================
  // CLEANUP
  // ========================================

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;

      flowId.current++;

      cancelCapture.current?.();
      cancelCapture.current = null;

      setKeepListening(false);
    };
  }, [setKeepListening]);

  // ========================================
  // CANCEL VOICE LOGIN
  // ========================================

  const cancelVoiceLogin = () => {
    flowId.current++;

    cancelCapture.current?.();
    cancelCapture.current = null;

    flowStarted.current = false;

    setKeepListening(false);

    setPassword("");
    latest.current.password = "";

    void speak(
      pick(
        "Voice login cancelled.",
        "वॉइस लॉगिन रद्द कर दिया गया है।",
      ),
    );
  };

  // ========================================
  // ASK PASSWORD
  // ========================================

  const askPassword = async () => {
    if (role !== "student") return;

    const currentFlow = ++flowId.current;

    cancelCapture.current?.();
    cancelCapture.current = null;

    flowStarted.current = true;

    setKeepListening(true);

    setPassword("");
    latest.current.password = "";

    setErrors({});

    await speak(
      pick(
        "Please speak your password now. Make sure nobody can overhear you.",
        "कृपया अपना पासवर्ड बोलिए। ध्यान रखें कि कोई आपकी आवाज़ न सुन सके।",
      ),
    );

    if (
      !mounted.current ||
      currentFlow !== flowId.current
    ) {
      return;
    }

    // Capture spoken password

    cancelCapture.current = captureNext(
      (heard) => {
        if (
          !mounted.current ||
          currentFlow !== flowId.current
        ) {
          return;
        }

        cancelCapture.current = null;

        const value =
          normalizeSpokenSecret(heard);

        if (!value.trim()) {
          void askPassword();
          return;
        }

        latest.current.password = value;

        setPassword(value);
        setErrors({});

        // Never repeat the actual password

        void speak(
          pick(
            "Password entered. Say login to sign in.",
            "पासवर्ड भर दिया गया है। लॉगिन करने के लिए लॉगिन बोलिए।",
          ),
        );
      },
      {
        secret: true,
        lang: "en-IN",
        onCancel: cancelVoiceLogin,
      },
    );
  };

  // ========================================
  // ASK ROLL NUMBER
  // ========================================

  const startVoiceLogin = async () => {
    if (role !== "student") return;

    const currentFlow = ++flowId.current;

    cancelCapture.current?.();
    cancelCapture.current = null;

    flowStarted.current = true;

    setKeepListening(true);
    setErrors({});

    setEmail("");
    setPassword("");

    latest.current = {
      email: "",
      password: "",
    };

    await speak(
      pick(
        "Please speak your roll number now.",
        "कृपया अपना रोल नंबर बोलिए।",
      ),
    );

    if (
      !mounted.current ||
      currentFlow !== flowId.current
    ) {
      return;
    }

    // Capture spoken roll number

    cancelCapture.current = captureNext(
      (heard) => {
        if (
          !mounted.current ||
          currentFlow !== flowId.current
        ) {
          return;
        }

        cancelCapture.current = null;

        const value = normalizeRollNumber(heard);

        console.log("Roll number captured:", value);

        if (!value) {
          void startVoiceLogin();
          return;
        }

        // Save roll number

        latest.current.email = value;

        // Automatically fill input

        setEmail(value);
        setErrors({});

        // Ask for password

        void askPassword();
      },
      {
        lang: "en-IN",
        onCancel: cancelVoiceLogin,
      },
    );
  };

  // ========================================
  // AUTOMATIC VOICE LOGIN
  // ========================================

  useEffect(() => {
    if (
      role === "student" &&
      listening &&
      !flowStarted.current &&
      !isDemo
    ) {
      flowStarted.current = true;

      void startVoiceLogin();
    }
  }, [role, listening, isDemo]);

  // ========================================
  // SIGN IN
  // ========================================

  const signIn = async (credentials: {
    email: string;
    password: string;
  }) => {
    if (signingIn.current) return;

    const parsed = schema.safeParse(credentials);

    if (!parsed.success) {
      const errs = fieldErrors(
        parsed.error.issues,
      );

      setErrors(errs);

      if (
        role === "student" &&
        !credentials.email.trim()
      ) {
        void startVoiceLogin();
      } else if (
        role === "student" &&
        !credentials.password
      ) {
        void askPassword();
      } else {
        void speak(
          "Please enter your login ID and password.",
        );
      }

      return;
    }

    signingIn.current = true;

    flowId.current++;

    cancelCapture.current?.();
    cancelCapture.current = null;

    setKeepListening(false);

    setErrors({});
    setBusy(true);

    const identifier = parsed.data.email
      .trim()
      .toLowerCase();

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

        setErrors({
          form: message,
        });

        void speak(message);

        return;
      }

      // Verify account role

      try {
        const me = await getMe();

        if (
          me.role !== role ||
          me.suspended
        ) {
          await supabase.auth.signOut();

          setErrors({
            form: "This account does not have access to the selected role.",
          });

          void speak(
            "This account does not have access to the selected role.",
          );

          return;
        }
      } catch {
        await supabase.auth.signOut();

        setErrors({
          form: "Could not verify your account. Contact your administrator.",
        });

        void speak(
          "Could not verify your account. Please sign in again.",
        );

        return;
      }

      // ====================================
      // SUCCESSFUL LOGIN
      // ====================================

      flowId.current++;

      cancelCapture.current?.();
      cancelCapture.current = null;

      setKeepListening(false);

      setPassword("");
      latest.current.password = "";

      void speak(
        pick(
          "Signed in. Opening your dashboard.",
          "साइन इन हो गया। आपका डैशबोर्ड खुल रहा है।",
        ),
      );

      void navigate({
        to: "/dashboard",
        replace: true,
      });
    } catch {
      setErrors({
        form: "Unable to sign in. Please try again.",
      });

      void speak(
        "Unable to sign in. Please try again.",
      );
    } finally {
      signingIn.current = false;

      if (mounted.current) {
        setBusy(false);
      }
    }
  };

  // ========================================
  // PAGE SUMMARY
  // ========================================

  usePageSummary(
    role === "student"
      ? null
      : "Sign in using your provided login credentials.",
  );

  // ========================================
  // VOICE COMMANDS
  // ========================================

  useVoiceHandler((command) => {
    if (role !== "student") return false;

    if (signingIn.current) return true;

    switch (command.type) {
      case "enter_email":
        void startVoiceLogin();
        return true;

      case "enter_password":
        void askPassword();
        return true;

      case "login":
        void signIn({
          email: latest.current.email,
          password: latest.current.password,
        });
        return true;

      case "open_login":
        void startVoiceLogin();
        return true;

      case "help":
        void speak(
          pick(
            LOGIN_HELP,
            LOGIN_HELP_HI,
          ),
        );
        return true;

      default:
        return false;
    }
  });

  // ========================================
  // FORM SUBMIT
  // ========================================

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    void signIn({
      email,
      password,
    });
  };

  // ========================================
  // UI
  // ========================================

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

          <h1 className="text-3xl font-bold">
            {isDemo ? "Demo " : ""}
            {roleName} Sign In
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
            <p
              role="alert"
              className="text-sm text-red-300"
            >
              {errors.form}
            </p>
          )}

          {/* Roll Number / Login ID */}

          <div>
            <label
              htmlFor="login-email"
              className="mb-2 block text-lg font-semibold"
            >
              {loginLabel}{" "}
              <span className="text-red-400">
                *
              </span>
            </label>

            <input
              id="login-email"
              type={
                role === "admin"
                  ? "email"
                  : "text"
              }
              autoComplete="username"
              placeholder={loginPlaceholder}
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                latest.current.email =
                  e.target.value;
              }}
              className="w-full h-14 rounded-xl bg-[#f9f9f9]
                px-4 text-base text-slate-900
                placeholder:text-slate-600
                focus:outline-none focus:ring-2 focus:ring-purple-400"
            />

            {errors.email && (
              <p
                className="mt-1 text-sm text-red-300"
                role="alert"
              >
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}

          <div>
            <label
              htmlFor="login-password"
              className="mb-2 block text-lg font-semibold"
            >
              Password{" "}
              <span className="text-red-400">
                *
              </span>
            </label>

            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              required
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                latest.current.password =
                  e.target.value;
              }}
              className="w-full h-14 rounded-xl bg-[#f9f9f9]
                px-4 text-base text-slate-900
                placeholder:text-slate-600
                focus:outline-none focus:ring-2 focus:ring-purple-400"
            />

            {errors.password && (
              <p
                className="mt-1 text-sm text-red-300"
                role="alert"
              >
                {errors.password}
              </p>
            )}
          </div>

          {/* Sign In Button */}

          <Button
            type="submit"
            disabled={busy}
            className="w-full h-16 rounded-xl
              bg-gradient-to-r from-[#a45bff] to-[#7535ef]
              text-white text-lg font-semibold
              hover:opacity-90"
          >
            {busy ? (
              <Loader2
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <LogIn aria-hidden="true" />
            )}

            {busy
              ? "Signing in..."
              : "Sign In"}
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