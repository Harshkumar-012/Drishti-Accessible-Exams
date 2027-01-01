import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { aiText } from "./ai.server";
import { audit, db, getRoles, must } from "./auth.server";
import { publicClient } from "./public.server";
import type { LanguageOption, Prefs, Role } from "./types";

const DEFAULT_LANGS: LanguageOption[] = [{ code: "en-IN", label: "English (India)", enabled: true }];

function parseLanguages(value: unknown): LanguageOption[] {
  const parsed = z.array(z.object({ code: z.string(), label: z.string(), enabled: z.boolean() })).safeParse(value);
  return parsed.success && parsed.data.length ? parsed.data : DEFAULT_LANGS;
}

export const getPublicInfo = createServerFn({ method: "GET" }).handler(async () => {
  const pub = publicClient();
  const [stats, settings] = await Promise.all([pub.rpc("public_stats"), pub.from("system_settings").select("registration_open, languages, support_message").eq("id", 1).maybeSingle()]);
  const s = z.object({ students: z.number(), teachers: z.number(), exams: z.number(), attempts: z.number(), answers: z.number() }).safeParse(stats.data);
  return {
    stats: s.success ? s.data : { students: 0, teachers: 0, exams: 0, attempts: 0, answers: 0 },
    registrationOpen: settings.data?.registration_open ?? true,
    languages: parseLanguages(settings.data?.languages).filter((l) => l.enabled),
  };
});

export const getMe = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const roles = await getRoles(context);
    const profile = must(await db.from("profiles").select("*").eq("id", context.userId).maybeSingle(), "Your profile could not be loaded");
    const { data: prefsRow } = await db.from("accessibility_preferences").select("*").eq("user_id", context.userId).maybeSingle();
    const settings = must(await db.from("system_settings").select("*").eq("id", 1).maybeSingle(), "Settings could not be loaded");
    const { count } = await db.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", context.userId).eq("read", false);
    const role: Role | "pending" = roles.includes("admin") ? "admin" : roles.includes("teacher") ? "teacher" : roles.includes("student") ? "student" : "pending";
    const prefs: Prefs | null = prefsRow
      ? {
          theme: prefsRow.theme, high_contrast: prefsRow.high_contrast, font_scale: prefsRow.font_scale, spacing: prefsRow.spacing, reduced_motion: prefsRow.reduced_motion,
          voice_enabled: prefsRow.voice_enabled, continuous_listening: prefsRow.continuous_listening, auto_read: prefsRow.auto_read, confirm_actions: prefsRow.confirm_actions,
          speech_rate: prefsRow.speech_rate, speech_pitch: prefsRow.speech_pitch, speech_volume: prefsRow.speech_volume, voice_uri: prefsRow.voice_uri, timer_announce_minutes: prefsRow.timer_announce_minutes,
        }
      : null;
    return {
      id: context.userId,
      role,
      suspended: profile.status !== "active",
      profile: {
        email: profile.email, full_name: profile.full_name, institution: profile.institution, grade: profile.grade, subject: profile.subject, language: profile.language,
        extra_time_percent: profile.extra_time_percent, accommodation_notes: profile.accommodation_notes, requested_role: profile.requested_role, created_at: profile.created_at,
      },
      prefs,
      unread: count ?? 0,
      settings: { languages: parseLanguages(settings.languages), sessionTimeoutMinutes: settings.session_timeout_minutes, supportMessage: settings.support_message },
    };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ full_name: z.string().trim().min(2, "Enter your full name").max(100), institution: z.string().trim().max(150), grade: z.string().trim().max(50), subject: z.string().trim().max(100), language: z.string().trim().min(2).max(12) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await db.from("profiles").update({ ...data, updated_at: new Date().toISOString() }).eq("id", context.userId);
    if (error) throw new Error("Could not save your profile.");
    await audit(context.userId, "profile.updated", "user", context.userId);
    return { ok: true };
  });

const prefsSchema = z.object({
  theme: z.enum(["light", "dark"]),
  high_contrast: z.boolean(),
  font_scale: z.number().min(0.85).max(2),
  spacing: z.enum(["normal", "relaxed", "wide"]),
  reduced_motion: z.boolean(),
  voice_enabled: z.boolean(),
  continuous_listening: z.boolean(),
  auto_read: z.boolean(),
  confirm_actions: z.boolean(),
  speech_rate: z.number().min(0.5).max(2),
  speech_pitch: z.number().min(0).max(2),
  speech_volume: z.number().min(0).max(1),
  voice_uri: z.string().max(300),
  timer_announce_minutes: z.number().int().min(0).max(60),
});

export const savePreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => prefsSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await db.from("accessibility_preferences").upsert({ user_id: context.userId, ...data, updated_at: new Date().toISOString() });
    if (error) throw new Error("Could not save your preferences.");
    return { ok: true };
  });

export const listNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const rows = must(await db.from("notifications").select("id, title, body, read, created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(30), "Could not load notifications");
    return rows;
  });

export const markNotificationsRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await db.from("notifications").update({ read: true }).eq("user_id", context.userId).eq("read", false);
    return { ok: true };
  });

export const submitFeedback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ category: z.enum(["feedback", "complaint", "accessibility", "technical"]), subject: z.string().trim().min(3, "Add a short subject").max(120), message: z.string().trim().min(10, "Describe the issue in at least 10 characters").max(2000) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const row = must(await db.from("feedback").insert({ user_id: context.userId, ...data }).select("id").single(), "Could not send your message");
    await audit(context.userId, "feedback.submitted", "feedback", row.id, { category: data.category });
    return { id: row.id };
  });

export const listMyFeedback = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => must(await db.from("feedback").select("id, category, subject, message, status, admin_response, created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50), "Could not load your messages"));

const PORTAL_GUIDE = `You are the स्वरlekh voice guide inside an accessible exam portal for blind and visually impaired students.
Answer in two to four short spoken sentences, plain text only, no lists or symbols.
You only explain how to use the portal: dashboard, exams, practice sets, results, history, profile, accessibility settings, voice settings, support, and the voice commands
(read question, next question, previous question, go to question number, select option A, start dictation, save answer, bookmark, time remaining, status, submit exam, help).
Keyboard shortcuts: Alt+V toggles the microphone, Alt+R reads the question, Alt+N next, Alt+P previous, Alt+T time remaining, Alt+S save, Alt+B bookmark, Alt+H help, Escape stops speech.
Never answer exam questions, subject questions, homework, or anything that could be a hint for a test. If asked, say that you can only help with using the portal.`;

export const askAssistant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ question: z.string().trim().min(2).max(400) }).parse(d))
  .handler(async ({ data, context }) => {
    // The guide is switched off while an exam is being taken, so it can never be used for hints.
    const { data: open } = await db.from("exam_attempts").select("id, exam_id").eq("student_id", context.userId).eq("status", "in_progress");
    if (open?.length) {
      const { data: exams } = await db.from("exams").select("id, mode").in("id", open.map((o) => o.exam_id));
      if (exams?.some((e) => e.mode === "exam")) return { answer: "The portal guide is not available while you have an exam in progress. Say help to hear the exam commands." };
    }
    const answer = await aiText(PORTAL_GUIDE, data.question);
    return { answer: answer.trim() };
  });

export const translateText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ examId: z.string().uuid(), language: z.string().trim().min(2).max(40) }).parse(d))
  .handler(async ({ data }) => {
    // Only the exam's instructions are translated; question text never passes through here.
    const exam = must(await db.from("exams").select("instructions, status").eq("id", data.examId).maybeSingle(), "Exam not found");
    if (exam.status === "draft" || !exam.instructions.trim()) throw new Error("There are no instructions to translate.");
    const text = await aiText(`Translate the exam instructions the user sends into ${data.language}. Keep the meaning exact, keep quoted voice commands in English, and reply with the translation only.`, exam.instructions);
    return { text: text.trim() };
  });

/** Stores the voice language chosen from the voice controls or by a spoken command. */
export const setMyLanguage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ language: z.enum(["en-IN", "hi-IN"]) }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await db.from("profiles").update({ language: data.language, updated_at: new Date().toISOString() }).eq("id", context.userId);
    if (error) throw new Error("Could not save your language.");
    return { ok: true };
  });
