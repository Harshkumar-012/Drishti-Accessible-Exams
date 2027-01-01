import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { AuthLayout } from "@/components/auth-layout";
import { TextField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useVoice } from "@/components/voice-provider";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password – स्वरlekh" },
      { name: "description", content: "Request a password reset link for your स्वरlekh account." },
      { property: "og:title", content: "Reset your password – स्वरlekh" },
      { property: "og:description", content: "Request a password reset link for your स्वरlekh account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ForgotPage,
});

const GUIDE = "Forgot password page. Enter the email address of your account and press Enter. We will email you a link to choose a new password.";

function ForgotPage() {
  const { speak } = useVoice();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = z.string().trim().email().safeParse(email);
    if (!parsed.success) {
      setError("Enter a valid email address");
      void speak("Enter a valid email address.");
      return;
    }
    setError("");
    setBusy(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${window.location.origin}/reset-password` });
    setBusy(false);
    if (err) {
      setError("The reset email could not be sent. Please wait a minute and try again.");
      void speak("The reset email could not be sent. Please wait a minute and try again.");
      return;
    }
    setSent(true);
    void speak("If an account exists for that address, a reset link is on its way. Check your email.");
  };

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="We will email you a link to choose a new one."
      guide={GUIDE}
      footer={
        <Link to="/auth" className="font-semibold text-primary underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <p role="status" className="rounded-2xl border border-border bg-card p-6 text-lg">
          If an account exists for <strong>{email}</strong>, a reset link is on its way. Open the link in that email to choose a new password.
        </p>
      ) : (
        <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-5">
          <TextField label="Email address" type="email" autoComplete="email" required spoken value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Mail aria-hidden="true" />}
            {busy ? "Sending…" : "Send reset link"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
