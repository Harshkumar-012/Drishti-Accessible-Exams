import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { GraduationCap, Loader2, MailCheck, Presentation, UserPlus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { AuthLayout } from "@/components/auth-layout";
import { Field, fieldErrors, TextField } from "@/components/form-field";
import { usePrefs } from "@/components/prefs-provider";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePageSummary, useVoice } from "@/components/voice-provider";
import { supabase } from "@/integrations/supabase/client";
import { getPublicInfo } from "@/lib/account.functions";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create an account – DRISHTI" },
      { name: "description", content: "Register as a student or teacher on DRISHTI, the accessible exam portal." },
      { property: "og:title", content: "Create an account – DRISHTI" },
      { property: "og:description", content: "Register as a student or teacher on DRISHTI, the accessible exam portal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RegisterPage,
});

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100, "The name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(200),
  password: z.string().min(8, "The password needs at least 8 characters").max(72, "The password is too long"),
  institution: z.string().trim().max(150, "The school name is too long"),
});

const GUIDE =
  "Registration page. First choose whether you are a student or a teacher. Then fill in your full name, email address, a password of at least eight characters, your school, and your preferred language. " +
  "Press Tab to move between fields and Enter to create the account. Teacher accounts are approved by an administrator before they can create exams.";

function RegisterPage() {
  const { speak } = useVoice();
  const { setLanguage } = usePrefs();
  const info = useServerFn(getPublicInfo);
  const { data } = useQuery({ queryKey: ["public-info"], queryFn: () => info() });
  const [role, setRole] = useState("student");
  const [form, setForm] = useState({ fullName: "", email: "", password: "", institution: "" });
  const [language, setLang] = useState("en-IN");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  usePageSummary(GUIDE);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error.issues);
      setErrors(errs);
      void speak(`Please fix: ${Object.values(errs).join(". ")}`);
      return;
    }
    setErrors({});
    setBusy(true);
    const { data: result, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: { emailRedirectTo: window.location.origin, data: { full_name: parsed.data.fullName, institution: parsed.data.institution, requested_role: role, language } },
    });
    setBusy(false);
    if (error) {
      const message = error.message.toLowerCase().includes("registered") ? "An account with this email already exists. Sign in instead." : error.message.toLowerCase().includes("password") ? "Choose a stronger password. Avoid common or leaked passwords." : "The account could not be created. Please try again.";
      setErrors({ form: message });
      void speak(message);
      return;
    }
    // An address that is already registered returns a user without identities.
    if (result.user && result.user.identities?.length === 0) {
      const message = "An account with this email already exists. Sign in instead.";
      setErrors({ form: message });
      void speak(message);
      return;
    }
    setLanguage(language);
    setSentTo(parsed.data.email);
    void speak(`Account created. We sent a confirmation link to ${parsed.data.email}. Open it to finish, then sign in.`);
  };

  if (sentTo) {
    return (
      <AuthLayout title="Check your email" subtitle="One more step to finish creating your account." guide={`We sent a confirmation link to ${sentTo}. Open it, then return here and sign in.`}>
        <div role="status" className="rounded-2xl border border-border bg-card p-6">
          <MailCheck aria-hidden="true" className="mb-3 size-10 text-primary" />
          <p className="text-lg">
            We sent a confirmation link to <strong>{sentTo}</strong>. Open the link, then sign in.
          </p>
          {role === "teacher" && <p className="mt-3 text-muted-foreground">After you confirm, an administrator reviews your teacher account before you can create exams.</p>}
          <Button asChild size="lg" className="mt-5 w-full">
            <Link to="/auth">Go to sign in</Link>
          </Button>
        </div>
      </AuthLayout>
    );
  }

  const closed = data && !data.registrationOpen;

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free for students and teachers."
      guide={GUIDE}
      footer={
        <p>
          Already registered?{" "}
          <Link to="/auth" className="font-semibold text-primary underline underline-offset-4">
            Sign in
          </Link>
        </p>
      }
    >
      {closed ? (
        <p role="status" className="rounded-2xl border border-border bg-card p-6 text-lg">
          Registration is closed at the moment. Please contact your school administrator for an account.
        </p>
      ) : (
        <form onSubmit={(e) => void onSubmit(e)} noValidate className="space-y-5">
          {errors["form"] && (
            <p role="alert" className="rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive">
              {errors["form"]}
            </p>
          )}
          <fieldset>
            <legend className="mb-2 text-base font-semibold">I am registering as</legend>
            <RadioGroup value={role} onValueChange={setRole} className="grid grid-cols-2 gap-3">
              {[
                { value: "student", label: "Student", icon: GraduationCap },
                { value: "teacher", label: "Teacher", icon: Presentation },
              ].map((o) => (
                <label key={o.value} htmlFor={`role-${o.value}`} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 border-border bg-card px-4 py-3 font-semibold has-data-[state=checked]:border-primary has-data-[state=checked]:bg-accent">
                  <RadioGroupItem id={`role-${o.value}`} value={o.value} />
                  <o.icon aria-hidden="true" className="size-5" />
                  {o.label}
                </label>
              ))}
            </RadioGroup>
          </fieldset>
          <TextField label="Full name" autoComplete="name" required spoken value={form.fullName} onChange={set("fullName")} error={errors["fullName"]} />
          <TextField label="Email address" type="email" autoComplete="email" required spoken value={form.email} onChange={set("email")} error={errors["email"]} />
          <TextField label="Password" type="password" autoComplete="new-password" required spoken hint="At least 8 characters." value={form.password} onChange={set("password")} error={errors["password"]} />
          <TextField label="School or institution" autoComplete="organization" spoken value={form.institution} onChange={set("institution")} error={errors["institution"]} />
          <Field label="Preferred language for voice" htmlFor="language">
            <Select value={language} onValueChange={setLang}>
              <SelectTrigger id="language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(data?.languages ?? [{ code: "en-IN", label: "English (India)", enabled: true }]).map((l) => (
                  <SelectItem key={l.code} value={l.code}>
                    {l.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? <Loader2 aria-hidden="true" className="animate-spin" /> : <UserPlus aria-hidden="true" />}
            {busy ? "Creating account…" : "Create account"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
