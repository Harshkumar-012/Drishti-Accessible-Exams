import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, Loader2, Save } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Field, fieldErrors, TextField } from "@/components/form-field";
import { usePrefs } from "@/components/prefs-provider";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { errorMessage, formatDate, PageHeader } from "@/components/ui-bits";
import { useVoice } from "@/components/voice-provider";
import { guard, useMe } from "@/hooks/use-me";
import { supabase } from "@/integrations/supabase/client";
import { updateProfile } from "@/lib/account.functions";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Profile – स्वरlekh" },
      {
        name: "description",
        content: "Your profile, language and password.",
      },
    ],
  }),
  beforeLoad: ({ context }) => guard(context.queryClient),
  component: ProfilePage,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(100),
  institution: z.string().trim().max(150),
  grade: z.string().trim().max(50),
  subject: z.string().trim().max(100),
  language: z.enum(["en", "hi"]),
});

function ProfilePage() {
  const me = useMe();
  const queryClient = useQueryClient();
  const { setLanguage } = usePrefs();
  const { speak } = useVoice();
  const save = useServerFn(updateProfile);

  const [form, setForm] = useState({
    full_name: me.profile.full_name,
    institution: me.profile.institution,
    grade: me.profile.grade,
    subject: me.profile.subject,
    language: me.profile.language === "hi" ? "hi" : "en",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pw, setPw] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [pwErrors, setPwErrors] = useState<Record<string, string>>({});
  const [pwBusy, setPwBusy] = useState(false);

  const mutation = useMutation({
    mutationFn: (data: z.infer<typeof schema>) => save({ data }),
    onSuccess: async () => {
      setLanguage(form.language);
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("Profile saved");
      void speak("Profile saved.");
    },
    onError: (e) => toast.error(errorMessage(e)),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    const parsed = schema.safeParse(form);

    if (!parsed.success) {
      const errs = fieldErrors(parsed.error.issues);
      setErrors(errs);
      void speak(`Please fix: ${Object.values(errs).join(". ")}`);
      return;
    }

    setErrors({});
    mutation.mutate(parsed.data);
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();

    const errs: Record<string, string> = {};

    if (!pw.current) {
      errs["current"] = "Enter your current password";
    }

    if (pw.next.length < 8) {
      errs["next"] = "The new password needs at least 8 characters";
    }

    if (pw.confirm !== pw.next) {
      errs["confirm"] = "The two passwords do not match";
    }

    setPwErrors(errs);

    if (Object.keys(errs).length) {
      void speak(`Please fix: ${Object.values(errs).join(". ")}`);
      return;
    }

    setPwBusy(true);

    const { error } = await supabase.auth.updateUser({
      password: pw.next,
      current_password: pw.current,
    });

    setPwBusy(false);

    if (error) {
      const lower = error.message.toLowerCase();

      const message =
        lower.includes("current") || lower.includes("invalid")
          ? "The current password is not correct."
          : lower.includes("different")
            ? "Choose a password you have not used before."
            : "The password could not be changed. Please try again.";

      setPwErrors({ form: message });
      void speak(message);
      return;
    }

    setPw({ current: "", next: "", confirm: "" });
    toast.success("Password changed");
    void speak("Password changed.");
  };

  const isStudent = me.role === "student";

  return (
    <>
      <PageHeader
        title="Profile"
        description="Your details and sign-in password."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={onSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft"
        >
          <h2 className="text-xl font-bold">Your details</h2>

          <TextField
            label="Full name"
            autoComplete="name"
            required
            value={form.full_name}
            onChange={(e) =>
              setForm({ ...form, full_name: e.target.value })
            }
            error={errors["full_name"]}
          />

          <TextField
            label="Email address"
            value={me.profile.email}
            readOnly
            hint="Your email address cannot be changed here."
          />

          <TextField
            label="School or institution"
            autoComplete="organization"
            value={form.institution}
            onChange={(e) =>
              setForm({ ...form, institution: e.target.value })
            }
            error={errors["institution"]}
          />

          {isStudent ? (
            <TextField
              label="Class or grade"
              value={form.grade}
              onChange={(e) =>
                setForm({ ...form, grade: e.target.value })
              }
              error={errors["grade"]}
            />
          ) : (
            <TextField
              label="Subjects you teach"
              value={form.subject}
              onChange={(e) =>
                setForm({ ...form, subject: e.target.value })
              }
              error={errors["subject"]}
            />
          )}

          {/* Only English and Hindi language options */}
          <Field
            label="Language for voice and speech recognition"
            htmlFor="profile-language"
          >
            <Select
              value={form.language}
              onValueChange={(v) =>
                setForm({ ...form, language: v })
              }
            >
              <SelectTrigger id="profile-language">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">Hindi</SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <Loader2
                aria-hidden="true"
                className="animate-spin"
              />
            ) : (
              <Save aria-hidden="true" />
            )}

            {mutation.isPending ? "Saving…" : "Save profile"}
          </Button>
        </form>

        <div className="space-y-6">
          <section
            aria-labelledby="account-heading"
            className="rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <h2 id="account-heading" className="text-xl font-bold">
              Account
            </h2>

            <dl className="mt-3 grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Role
                </dt>

                <dd className="text-lg font-semibold capitalize">
                  {me.role === "admin" ? "Administrator" : me.role}
                </dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-muted-foreground">
                  Member since
                </dt>

                <dd className="text-lg font-semibold">
                  {formatDate(me.profile.created_at)}
                </dd>
              </div>

              {isStudent && (
                <div className="col-span-2">
                  <dt className="text-sm font-medium text-muted-foreground">
                    Exam accommodation
                  </dt>

                  <dd className="text-lg font-semibold">
                    {me.profile.extra_time_percent
                      ? `${me.profile.extra_time_percent}% extra time in every exam`
                      : "No extra time on record"}
                  </dd>

                  <p className="text-sm text-muted-foreground">
                    Extra time is set by the administrator. Use Feedback
                    and support to request a change.
                  </p>
                </div>
              )}
            </dl>
          </section>

          <form
            onSubmit={(e) => void changePassword(e)}
            noValidate
            className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft"
          >
            <h2 className="text-xl font-bold">Change password</h2>

            {pwErrors["form"] && (
              <p
                role="alert"
                className="rounded-lg border-2 border-destructive px-4 py-3 font-semibold text-destructive"
              >
                {pwErrors["form"]}
              </p>
            )}

            <TextField
              label="Current password"
              type="password"
              autoComplete="current-password"
              required
              value={pw.current}
              onChange={(e) =>
                setPw({ ...pw, current: e.target.value })
              }
              error={pwErrors["current"]}
            />

            <TextField
              label="New password"
              type="password"
              autoComplete="new-password"
              required
              hint="At least 8 characters."
              value={pw.next}
              onChange={(e) =>
                setPw({ ...pw, next: e.target.value })
              }
              error={pwErrors["next"]}
            />

            <TextField
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              required
              value={pw.confirm}
              onChange={(e) =>
                setPw({ ...pw, confirm: e.target.value })
              }
              error={pwErrors["confirm"]}
            />

            <Button
              type="submit"
              variant="outline"
              disabled={pwBusy}
            >
              {pwBusy ? (
                <Loader2
                  aria-hidden="true"
                  className="animate-spin"
                />
              ) : (
                <KeyRound aria-hidden="true" />
              )}

              {pwBusy ? "Changing…" : "Change password"}
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}