import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  GraduationCap,
  Loader2,
  MailCheck,
  Presentation,
  UserPlus,
} from "lucide-react";

import { useState, type FormEvent } from "react";
import { z } from "zod";

import { AuthLayout } from "@/components/auth-layout";
import { Field, fieldErrors, TextField } from "@/components/form-field";
import { usePrefs } from "@/components/prefs-provider";
import { Button } from "@/components/ui/button";

import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  usePageSummary,
  useVoice,
} from "@/components/voice-provider";

import { supabase } from "@/integrations/supabase/client";
import { getPublicInfo } from "@/lib/account.functions";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create an account – DRISHTI" },
      {
        name: "description",
        content: "Register as a student or teacher on DRISHTI.",
      },
      {
        property: "og:title",
        content: "Create an account – DRISHTI",
      },
      {
        property: "og:description",
        content: "Register as a student or teacher on DRISHTI.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(200),
  password: z.string().min(8, "Password needs at least 8 characters").max(72),
  institution: z.string().trim().max(150),
});

const GUIDE =
  "Registration page. First choose whether you are a student or a teacher. " +
  "Then fill in your full name, email address, password, school, and preferred language. " +
  "Press Tab to move between fields and Enter to create the account. " +
  "A six digit OTP will be sent to your email. " +
  "Teacher accounts require administrator approval.";

function RegisterPage() {
  const { speak } = useVoice();
  const { setLanguage } = usePrefs();

  const info = useServerFn(getPublicInfo);

  const { data } = useQuery({
    queryKey: ["public-info"],
    queryFn: () => info(),
  });

  const [role, setRole] = useState("student");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    institution: "",
  });

  const [language, setLang] = useState("en-IN");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  // OTP states
  const [sentTo, setSentTo] = useState("");
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [otpMessage, setOtpMessage] = useState("");

  usePageSummary(GUIDE);

  const set =
    (key: keyof typeof form) =>
    (e: { target: { value: string } }) =>
      setForm((f) => ({
        ...f,
        [key]: e.target.value,
      }));

  // ==========================
  // CREATE ACCOUNT
  // ==========================

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (busy) return;

    const parsed = schema.safeParse(form);

    if (!parsed.success) {
      const errs = fieldErrors(parsed.error.issues);

      setErrors(errs);

      void speak(
        `Please fix: ${Object.values(errs).join(". ")}`
      );

      return;
    }

    setErrors({});
    setBusy(true);

    try {
      const { data: result, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,

        options: {
          data: {
            full_name: parsed.data.fullName,
            institution: parsed.data.institution,
            requested_role: role,
            language,
          },
        },
      });

      if (error) {
        const message = error.message;

        setErrors({ form: message });
        void speak(message);

        return;
      }

      if (result.user && result.user.identities?.length === 0) {
        const message =
          "An account with this email already exists. Sign in instead.";

        setErrors({ form: message });
        void speak(message);

        return;
      }

      setLanguage(language);

      // If email confirmation is disabled
      if (result.session) {
        window.location.href = "/dashboard";
        return;
      }

      setSentTo(parsed.data.email);

      void speak(
        `Account created. A six digit OTP has been sent to ${parsed.data.email}. Enter the OTP to verify your email.`
      );
    } catch {
      setErrors({
        form: "Something went wrong. Please try again.",
      });
    } finally {
      setBusy(false);
    }
  };

  // ==========================
  // VERIFY OTP
  // ==========================

  const verifyOTP = async (e: FormEvent) => {
    e.preventDefault();

    if (verifying) return;

    setOtpError("");
    setOtpMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setOtpError("Enter a valid 6-digit OTP.");
      void speak("Please enter a valid six digit OTP.");
      return;
    }

    setVerifying(true);

    try {
      const { error } = await supabase.auth.verifyOtp({
        email: sentTo,
        token: otp,
        type: "signup",
      });

      if (error) {
        setOtpError("Invalid or expired OTP. Please try again.");

        void speak(
          "Invalid or expired OTP. Please try again."
        );

        return;
      }

      void speak("Email verified successfully.");

      window.location.href = "/dashboard";
    } catch {
      setOtpError("Verification failed. Please try again.");
    } finally {
      setVerifying(false);
    }
  };

  // ==========================
  // RESEND OTP
  // ==========================

  const resendOTP = async () => {
    if (resending || verifying) return;

    setResending(true);
    setOtpError("");
    setOtpMessage("");

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: sentTo,
      });

      if (error) {
        setOtpError(error.message);
        return;
      }

      setOtp("");

      setOtpMessage(
        "A new OTP has been sent to your email."
      );

      void speak(
        "A new verification OTP has been sent to your email."
      );
    } catch {
      setOtpError("Unable to resend OTP. Please try again.");
    } finally {
      setResending(false);
    }
  };

  // ==========================
  // OTP VERIFICATION PAGE
  // ==========================

  if (sentTo) {
    return (
      <AuthLayout
        title="Verify your email"
        subtitle="Enter the 6-digit OTP sent to your email."
        guide={`A verification code has been sent to ${sentTo}. Enter the six digit code and press Verify OTP.`}
      >
        <div className="rounded-2xl border border-border bg-card p-6">

          <MailCheck
            aria-hidden="true"
            className="mb-3 size-10 text-primary"
          />

          <p className="text-lg">
            We sent a 6-digit OTP to{" "}
            <strong>{sentTo}</strong>.
          </p>

          {role === "teacher" && (
            <p className="mt-3 text-muted-foreground">
              After email verification, an administrator
              reviews your teacher account before you can
              create exams.
            </p>
          )}

          <form
            onSubmit={(e) => void verifyOTP(e)}
            className="mt-5 space-y-5"
          >
            <div className="space-y-2">
              <label
                htmlFor="verification-otp"
                className="text-base font-semibold"
              >
                Enter OTP
              </label>

              <input
                id="verification-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  setOtp(
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  );

                  setOtpError("");
                }}
                placeholder="Enter 6-digit OTP"
                aria-invalid={Boolean(otpError)}
                aria-describedby="otp-feedback"
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-center text-xl tracking-[0.3em] focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div id="otp-feedback" aria-live="polite">
              {otpError && (
                <p role="alert" className="text-destructive">
                  {otpError}
                </p>
              )}

              {otpMessage && (
                <p className="text-primary">
                  {otpMessage}
                </p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={verifying || resending}
            >
              {verifying ? (
                <>
                  <Loader2 className="animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify OTP"
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={resending || verifying}
              onClick={() => void resendOTP()}
            >
              {resending ? "Sending..." : "Resend OTP"}
            </Button>

          </form>
        </div>
      </AuthLayout>
    );
  }

  // ==========================
  // REGISTRATION PAGE
  // ==========================

  const closed = data && !data.registrationOpen;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free for students and teachers."
      guide={GUIDE}
      footer={
        <p>
          Already registered?{" "}
          <Link
            to="/auth"
            className="font-semibold text-primary underline underline-offset-4"
          >
            Sign in
          </Link>
        </p>
      }
    >
      {closed ? (
        <p
          role="status"
          className="rounded-2xl border border-border bg-card p-6 text-lg"
        >
          Registration is closed at the moment.
          Please contact your school administrator.
        </p>
      ) : (
        <form
          onSubmit={(e) => void onSubmit(e)}
          noValidate
          className="space-y-5"
        >
          {errors["form"] && (
            <p
              role="alert"
              className="rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive"
            >
              {errors["form"]}
            </p>
          )}

          <fieldset>
            <legend className="mb-2 text-base font-semibold">
              I am registering as
            </legend>

            <RadioGroup
              value={role}
              onValueChange={setRole}
              className="grid grid-cols-2 gap-3"
            >
              {[
                {
                  value: "student",
                  label: "Student",
                  icon: GraduationCap,
                },
                {
                  value: "teacher",
                  label: "Teacher",
                  icon: Presentation,
                },
              ].map((o) => (
                <label
                  key={o.value}
                  htmlFor={`role-${o.value}`}
                  className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-card px-4 py-3 font-semibold has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent"
                >
                  <RadioGroupItem
                    id={`role-${o.value}`}
                    value={o.value}
                  />

                  <o.icon
                    aria-hidden="true"
                    className="size-5"
                  />

                  {o.label}
                </label>
              ))}
            </RadioGroup>
          </fieldset>

          <TextField
            label="Full name"
            autoComplete="name"
            required
            spoken
            value={form.fullName}
            onChange={set("fullName")}
            error={errors["fullName"]}
          />

          <TextField
            label="Email address"
            type="email"
            autoComplete="email"
            required
            spoken
            value={form.email}
            onChange={set("email")}
            error={errors["email"]}
          />

          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            required
            spoken
            hint="At least 8 characters."
            value={form.password}
            onChange={set("password")}
            error={errors["password"]}
          />

          <TextField
            label="School or institution"
            autoComplete="organization"
            spoken
            value={form.institution}
            onChange={set("institution")}
            error={errors["institution"]}
          />

          <Field
            label="Preferred language for voice"
            htmlFor="language"
          >
            <Select
              value={language}
              onValueChange={setLang}
            >
              <SelectTrigger id="language">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                {(
                  data?.languages ?? [
                    {
                      code: "en-IN",
                      label: "English (India)",
                      enabled: true,
                    },
                  ]
                ).map((l) => (
                  <SelectItem
                    key={l.code}
                    value={l.code}
                  >
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy}
          >
            {busy ? (
              <Loader2
                aria-hidden="true"
                className="animate-spin"
              />
            ) : (
              <UserPlus aria-hidden="true" />
            )}

            {busy ? "Creating account…" : "Create account"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}