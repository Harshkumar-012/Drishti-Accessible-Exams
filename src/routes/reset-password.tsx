import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { KeyRound, Loader2 } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { AuthLayout } from "@/components/auth-layout";
import { TextField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useVoice } from "@/components/voice-provider";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password – स्वरlekh" },
      { name: "description", content: "Set a new password for your स्वरlekh account." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Choose a new password – स्वरlekh" },
      { property: "og:description", content: "Set a new password for your स्वरlekh account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPage,
});

const GUIDE = "Choose a new password page. Enter a new password of at least eight characters, enter it again to confirm, and press Enter.";

function ResetPage() {
  const navigate = useNavigate();
  const { speak } = useVoice();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // The emailed link carries type=recovery; the session it creates may only be used to set a password.
    const isRecovery = window.location.hash.includes("type=recovery") || new URLSearchParams(window.location.search).get("type") === "recovery";
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setState("ready");
    });
    void supabase.auth.getSession().then(({ data: s }) => {
      setState((prev) => (prev === "ready" ? prev : s.session && isRecovery ? "ready" : isRecovery ? "checking" : "invalid"));
    });
    const timer = window.setTimeout(() => setState((prev) => (prev === "checking" ? "invalid" : prev)), 6000);
    return () => {
      data.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (password.length < 8) errs["password"] = "The password needs at least 8 characters";
    if (confirm !== password) errs["confirm"] = "The two passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) {
      void speak(`Please fix: ${Object.values(errs).join(". ")}`);
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      const message = error.message.toLowerCase().includes("different") ? "Choose a password you have not used before." : "The password could not be changed. Request a new reset link and try again.";
      setErrors({ form: message });
      void speak(message);
      return;
    }
    void speak("Password changed. Opening your dashboard.");
    void navigate({ to: "/dashboard", replace: true });
  };

  return (
    <AuthLayout title="Choose a new password" subtitle="Pick something you have not used before." guide={GUIDE}>
      {state === "checking" && (
        <p role="status" className="flex items-center gap-2 text-lg">
          <Loader2 aria-hidden="true" className="animate-spin" /> Checking your reset link…
        </p>
      )}
      {state === "invalid" && (
        <div role="alert" className="rounded-2xl border border-border bg-card p-6">
          <p className="text-lg">This reset link is missing or has expired.</p>
          <Button asChild className="mt-4">
            <Link to="/forgot-password">Request a new link</Link>
          </Button>
        </div>
      )}
      {state === "ready" && (
        <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-5">
          {errors["form"] && (
            <p role="alert" className="rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive">
              {errors["form"]}
            </p>
          )}
          <TextField label="New password" type="password" autoComplete="new-password" required spoken hint="At least 8 characters." value={password} onChange={(e) => setPassword(e.target.value)} error={errors["password"]} />
          <TextField label="Confirm new password" type="password" autoComplete="new-password" required spoken value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors["confirm"]} />
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : <KeyRound aria-hidden="true" />}
            {busy ? "Saving…" : "Save new password"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
