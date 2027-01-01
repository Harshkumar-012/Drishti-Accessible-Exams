import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { allRows } from "./analytics.server";
import { audit, db, must, notify, requireRole } from "./auth.server";

const idInput = (d: unknown) => z.object({ id: z.string().uuid() }).parse(d);

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireRole(context, ["admin"]);
    const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
    const since = new Date(Date.now() - 13 * 86400000);
    since.setUTCHours(0, 0, 0, 0);
    const [students, teachers, pendingTeachers, exams, published, attempts, live, openFeedback, suspended] = await Promise.all([
      count(db.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "student")),
      count(db.from("user_roles").select("id", { count: "exact", head: true }).eq("role", "teacher")),
      count(db.from("profiles").select("id", { count: "exact", head: true }).eq("requested_role", "teacher").eq("teacher_approved", false)),
      count(db.from("exams").select("id", { count: "exact", head: true })),
      count(db.from("exams").select("id", { count: "exact", head: true }).eq("status", "published")),
      count(db.from("exam_attempts").select("id", { count: "exact", head: true })),
      count(db.from("exam_attempts").select("id", { count: "exact", head: true }).eq("status", "in_progress")),
      count(db.from("feedback").select("id", { count: "exact", head: true }).neq("status", "resolved")),
      count(db.from("profiles").select("id", { count: "exact", head: true }).eq("status", "suspended")),
    ]);
    const recentAttempts = await allRows((from, to) => db.from("exam_attempts").select("id, started_at, percentage, exam_id").gte("started_at", since.toISOString()).order("started_at").order("id").range(from, to));
    const days: { day: string; attempts: number }[] = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(since.getTime() + i * 86400000);
      const key = d.toISOString().slice(0, 10);
      days.push({ day: key.slice(5), attempts: recentAttempts.filter((a) => a.started_at.slice(0, 10) === key).length });
    }
    const allScored = await allRows((from, to) => db.from("exam_attempts").select("id, exam_id, percentage").not("percentage", "is", null).order("id").range(from, to));
    const { data: examRows } = await db.from("exams").select("id, subject, status").limit(1000);
    const subjectMap = new Map<string, number[]>();
    for (const a of allScored) {
      const subject = examRows?.find((e) => e.id === a.exam_id)?.subject ?? "General";
      subjectMap.set(subject, [...(subjectMap.get(subject) ?? []), a.percentage ?? 0]);
    }
    const statusCounts = ["draft", "published", "closed"].map((status) => ({ status, count: (examRows ?? []).filter((e) => e.status === status).length }));
    const { data: logs } = await db.from("audit_logs").select("id, actor_label, action, details, created_at").order("created_at", { ascending: false }).limit(8);
    const { data: pending } = await db.from("profiles").select("id, full_name, email, institution, subject, created_at").eq("requested_role", "teacher").eq("teacher_approved", false).order("created_at").limit(20);
    return {
      totals: { students, teachers, pendingTeachers, exams, published, attempts, live, openFeedback, suspended },
      days,
      subjects: [...subjectMap.entries()].map(([subject, list]) => ({ subject, average: Math.round(list.reduce((s, p) => s + p, 0) / list.length), attempts: list.length })),
      statusCounts,
      logs: logs ?? [],
      pending: pending ?? [],
    };
  });

export const listUsers = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ search: z.string().trim().max(80), role: z.enum(["all", "student", "teacher", "admin", "pending"]), page: z.number().int().min(1).max(10000) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    const size = 20;
    let ids: string[] | null = null;
    if (data.role === "student" || data.role === "teacher" || data.role === "admin") {
      ids = (await allRows((from, to) => db.from("user_roles").select("id, user_id").eq("role", data.role as "student" | "teacher" | "admin").order("id").range(from, to))).map((r) => r.user_id);
      if (!ids.length) return { users: [], total: 0, page: 1, pages: 1 };
    }
    let q = db.from("profiles").select("*", { count: "exact" });
    if (ids) q = q.in("id", ids);
    if (data.role === "pending") q = q.eq("requested_role", "teacher").eq("teacher_approved", false);
    if (data.search) {
      const term = data.search.replace(/[%,()]/g, " ");
      q = q.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
    }
    const { data: rows, count, error } = await q.order("created_at", { ascending: false }).order("id").range((data.page - 1) * size, data.page * size - 1);
    if (error) throw new Error("Could not load users");
    const { data: roles } = rows?.length ? await db.from("user_roles").select("user_id, role").in("user_id", rows.map((r) => r.id)) : { data: [] };
    return {
      users: (rows ?? []).map((p) => {
        const mine = (roles ?? []).filter((r) => r.user_id === p.id).map((r) => r.role);
        return {
          id: p.id, name: p.full_name, email: p.email, institution: p.institution, status: p.status, createdAt: p.created_at, extraTimePercent: p.extra_time_percent, accommodationNotes: p.accommodation_notes,
          role: mine.includes("admin") ? "admin" : mine.includes("teacher") ? "teacher" : mine.includes("student") ? "student" : "pending",
        };
      }),
      total: count ?? 0,
      page: data.page,
      pages: Math.max(1, Math.ceil((count ?? 0) / size)),
    };
  });

export const approveTeacher = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), approve: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    const profile = must(await db.from("profiles").select("id, full_name, requested_role").eq("id", data.id).maybeSingle(), "User not found");
    if (profile.requested_role !== "teacher") throw new Error("This person did not register as a teacher.");
    if (data.approve) {
      const { error } = await db.from("user_roles").upsert({ user_id: data.id, role: "teacher" }, { onConflict: "user_id,role" });
      if (error) throw new Error("Could not approve the teacher.");
      await db.from("profiles").update({ teacher_approved: true }).eq("id", data.id);
      await notify(data.id, "Teacher account approved", "You can now create and schedule exams.");
    } else {
      await db.from("user_roles").delete().eq("user_id", data.id).eq("role", "teacher");
      await db.from("profiles").update({ teacher_approved: false }).eq("id", data.id);
    }
    await audit(context.userId, data.approve ? "teacher.approved" : "teacher.approval_withdrawn", "user", data.id, { name: profile.full_name });
    return { ok: true };
  });

export const setUserStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), status: z.enum(["active", "suspended"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    if (data.id === context.userId) throw new Error("You cannot suspend your own account.");
    const profile = must(await db.from("profiles").update({ status: data.status }).eq("id", data.id).select("full_name").single(), "User not found");
    await audit(context.userId, data.status === "suspended" ? "user.suspended" : "user.reactivated", "user", data.id, { name: profile.full_name });
    return { ok: true };
  });

export const setAccommodation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), extraTimePercent: z.number().int().min(0).max(200), notes: z.string().trim().max(500) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    const profile = must(await db.from("profiles").update({ extra_time_percent: data.extraTimePercent, accommodation_notes: data.notes }).eq("id", data.id).select("full_name").single(), "User not found");
    await audit(context.userId, "accommodation.updated", "user", data.id, { name: profile.full_name, extra_time_percent: data.extraTimePercent });
    await notify(data.id, "Exam accommodation updated", data.extraTimePercent ? `You now receive ${data.extraTimePercent} percent extra time in every exam.` : "Your extra time allowance was removed.");
    return { ok: true };
  });

export const createUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      email: z.string().trim().min(1).max(200),
      password: z.string().min(8).max(72),
      fullName: z.string().trim().min(2).max(100),
      role: z.enum(["student", "teacher", "admin"]),
      institution: z.string().trim().max(150),
    }).parse(d)
  )
  .handler(async ({ data, context }) => {
    const roles = await requireRole(context, [
      "admin",
      "teacher",
    ]);

    // Teacher can create only student accounts.
    if (!roles.includes("admin") && data.role !== "student") {
      throw new Error(
        "Only administrators can create teacher accounts."
      );
    }

    const identifier = data.email.trim().toLowerCase();

    // Validate student roll number and teacher ID.
    if (data.role !== "admin") {
      if (!/^[a-z0-9_-]+$/.test(identifier)) {
        throw new Error(
          "Use only letters, numbers, hyphens or underscores for the login ID."
        );
      }
    }

    // Generate an ASCII-only internal email.
    const loginEmail =
      data.role === "admin"
        ? z.string().email().parse(identifier)
        : `${data.role}.${identifier}@accounts.svarlekh.com`;

    // Create account in Supabase Auth.
    const { data: created, error } =
      await db.auth.admin.createUser({
        email: loginEmail,
        password: data.password,
        email_confirm: true,

        user_metadata: {
          full_name: data.fullName,
          institution: data.institution,
          requested_role: data.role,
        },
      });

    if (error || !created.user) {
      throw new Error(
        error?.message || "Could not create account."
      );
    }

    const id = created.user.id;

    // Assign the selected role.
    const { error: roleError } = await db
      .from("user_roles")
      .upsert(
        {
          user_id: id,
          role: data.role,
        },
        {
          onConflict: "user_id,role",
        }
      );

    if (roleError) {
      await db.auth.admin.deleteUser(id);

      throw new Error("Could not assign user role.");
    }

    // Approve teacher account automatically.
    if (data.role === "teacher") {
      const { error: profileError } = await db
        .from("profiles")
        .update({
          teacher_approved: true,
          requested_role: "teacher",
        })
        .eq("id", id);

      if (profileError) {
        throw new Error("Could not approve teacher profile.");
      }
    }

    if (data.role === "admin") {
      await db
        .from("profiles")
        .update({ requested_role: "admin" })
        .eq("id", id);
    }

    await audit(
      context.userId,
      "user.created",
      "user",
      id,
      {
        name: data.fullName,
        role: data.role,
      }
    );

    return {
      id,
      loginId: identifier,
      role: data.role,
    };
  });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    if (data.id === context.userId) throw new Error("You cannot delete your own account.");
    const { data: profile } = await db.from("profiles").select("full_name").eq("id", data.id).maybeSingle();
    const { error } = await db.auth.admin.deleteUser(data.id);
    if (error) throw new Error("Could not delete the account.");
    await audit(context.userId, "user.deleted", "user", data.id, { name: profile?.full_name ?? "" });
    return { ok: true };
  });

export const listAllExams = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireRole(context, ["admin"]);
    const exams = must(await db.from("exams").select("*").order("created_at", { ascending: false }).limit(500), "Could not load exams");
    const ids = exams.map((e) => e.id);
    const teacherIds = [...new Set(exams.map((e) => e.teacher_id))];
    const { data: teachers } = teacherIds.length ? await db.from("profiles").select("id, full_name").in("id", teacherIds) : { data: [] };
    const attempts = ids.length ? await allRows((from, to) => db.from("exam_attempts").select("id, exam_id, status, percentage").in("exam_id", ids).order("id").range(from, to)) : [];
    const questions = ids.length ? await allRows((from, to) => db.from("questions").select("id, exam_id").in("exam_id", ids).order("id").range(from, to)) : [];
    return exams.map((e) => {
      const mine = attempts.filter((a) => a.exam_id === e.id);
      const scored = mine.filter((a) => a.percentage !== null);
      return {
        id: e.id, title: e.title, subject: e.subject, mode: e.mode, status: e.status, durationMinutes: e.duration_minutes, createdAt: e.created_at, teacher: teachers?.find((t) => t.id === e.teacher_id)?.full_name ?? "Teacher",
        questions: questions.filter((q) => q.exam_id === e.id).length, attempts: mine.length, live: mine.filter((a) => a.status === "in_progress").length,
        average: scored.length ? Math.round(scored.reduce((s, a) => s + (a.percentage ?? 0), 0) / scored.length) : null,
      };
    });
  });

export const listAuditLogs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ search: z.string().trim().max(80), page: z.number().int().min(1).max(100000) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    const size = 25;
    let q = db.from("audit_logs").select("*", { count: "exact" });
    if (data.search) {
      const term = data.search.replace(/[%,()]/g, " ");
      q = q.or(`action.ilike.%${term}%,actor_label.ilike.%${term}%`);
    }
    const { data: rows, count, error } = await q.order("created_at", { ascending: false }).order("id").range((data.page - 1) * size, data.page * size - 1);
    if (error) throw new Error("Could not load the activity log");
    return { logs: (rows ?? []).map((r) => ({ id: r.id, actor: r.actor_label, action: r.action, entityType: r.entity_type, details: JSON.stringify(r.details), createdAt: r.created_at })), total: count ?? 0, pages: Math.max(1, Math.ceil((count ?? 0) / size)) };
  });

export const getSystemSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await requireRole(context, ["admin"]);
    const s = must(await db.from("system_settings").select("*").eq("id", 1).maybeSingle(), "Could not load settings");
    const langs = z.array(z.object({ code: z.string(), label: z.string(), enabled: z.boolean() })).safeParse(s.languages);
    return {
      registrationOpen: s.registration_open, languages: langs.success ? langs.data : [], defaultSpeechRate: s.default_speech_rate, defaultFontScale: s.default_font_scale, defaultHighContrast: s.default_high_contrast,
      defaultTimerAnnounceMinutes: s.default_timer_announce_minutes, sessionTimeoutMinutes: s.session_timeout_minutes, supportMessage: s.support_message,
    };
  });

export const saveSystemSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      registrationOpen: z.boolean(),
      languages: z.array(z.object({ code: z.string().trim().min(2).max(12), label: z.string().trim().min(2).max(40), enabled: z.boolean() })).min(1).max(40),
      defaultSpeechRate: z.number().min(0.5).max(2),
      defaultFontScale: z.number().min(0.85).max(2),
      defaultHighContrast: z.boolean(),
      defaultTimerAnnounceMinutes: z.number().int().min(0).max(60),
      sessionTimeoutMinutes: z.number().int().min(5).max(480),
      supportMessage: z.string().trim().max(300),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    if (!data.languages.some((l) => l.enabled)) throw new Error("Keep at least one language enabled.");
    must(
      await db.from("system_settings").update({
        registration_open: data.registrationOpen, languages: data.languages, default_speech_rate: data.defaultSpeechRate, default_font_scale: data.defaultFontScale, default_high_contrast: data.defaultHighContrast,
        default_timer_announce_minutes: data.defaultTimerAnnounceMinutes, session_timeout_minutes: data.sessionTimeoutMinutes, support_message: data.supportMessage, updated_at: new Date().toISOString(),
      }).eq("id", 1).select("id").single(),
      "Could not save settings",
    );
    await audit(context.userId, "settings.updated", "settings", "1");
    return { ok: true };
  });

export const listFeedback = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ status: z.enum(["all", "open", "in_progress", "resolved"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    let q = db.from("feedback").select("*").order("created_at", { ascending: false }).limit(200);
    if (data.status !== "all") q = q.eq("status", data.status);
    const rows = must(await q, "Could not load feedback");
    const ids = [...new Set(rows.map((r) => r.user_id))];
    const { data: people } = ids.length ? await db.from("profiles").select("id, full_name, email").in("id", ids) : { data: [] };
    return rows.map((r) => ({ id: r.id, category: r.category, subject: r.subject, message: r.message, status: r.status, response: r.admin_response, createdAt: r.created_at, from: people?.find((p) => p.id === r.user_id)?.full_name ?? "User", email: people?.find((p) => p.id === r.user_id)?.email ?? "" }));
  });

export const respondFeedback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid(), status: z.enum(["open", "in_progress", "resolved"]), response: z.string().trim().max(2000) }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context, ["admin"]);
    const row = must(await db.from("feedback").update({ status: data.status, admin_response: data.response, updated_at: new Date().toISOString() }).eq("id", data.id).select("user_id, subject").single(), "Message not found");
    if (data.response) await notify(row.user_id, "Support replied", `We replied to "${row.subject}".`);
    await audit(context.userId, "feedback.updated", "feedback", data.id, { status: data.status });
    return { ok: true };
  });
