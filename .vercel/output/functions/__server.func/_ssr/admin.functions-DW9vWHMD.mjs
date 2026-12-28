import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { a as object, i as number, n as array, o as string, r as boolean, t as _enum } from "../_libs/zod.mjs";
import { a as must, n as createServerRpc, o as notify, r as db, s as requireRole, t as audit } from "./auth.server-CmDwVhoS.mjs";
import { t as allRows } from "./analytics.server-BU0Lok3t.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.functions-DW9vWHMD.js
var idInput = (d) => object({ id: string().uuid() }).parse(d);
var getAdminDashboard_createServerFn_handler = createServerRpc({
	id: "bd91712aa12a864ae43341e860d6d1c64b91b59ae5ce60ea0dbdc10eee9819c1",
	name: "getAdminDashboard",
	filename: "src/lib/admin.functions.ts"
}, (opts) => getAdminDashboard.__executeServer(opts));
var getAdminDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getAdminDashboard_createServerFn_handler, async ({ context }) => {
	await requireRole(context, ["admin"]);
	const count = async (q) => (await q).count ?? 0;
	const since = /* @__PURE__ */ new Date(Date.now() - 11232e5);
	since.setUTCHours(0, 0, 0, 0);
	const [students, teachers, pendingTeachers, exams, published, attempts, live, openFeedback, suspended] = await Promise.all([
		count(db.from("user_roles").select("id", {
			count: "exact",
			head: true
		}).eq("role", "student")),
		count(db.from("user_roles").select("id", {
			count: "exact",
			head: true
		}).eq("role", "teacher")),
		count(db.from("profiles").select("id", {
			count: "exact",
			head: true
		}).eq("requested_role", "teacher").eq("teacher_approved", false)),
		count(db.from("exams").select("id", {
			count: "exact",
			head: true
		})),
		count(db.from("exams").select("id", {
			count: "exact",
			head: true
		}).eq("status", "published")),
		count(db.from("exam_attempts").select("id", {
			count: "exact",
			head: true
		})),
		count(db.from("exam_attempts").select("id", {
			count: "exact",
			head: true
		}).eq("status", "in_progress")),
		count(db.from("feedback").select("id", {
			count: "exact",
			head: true
		}).neq("status", "resolved")),
		count(db.from("profiles").select("id", {
			count: "exact",
			head: true
		}).eq("status", "suspended"))
	]);
	const recentAttempts = await allRows((from, to) => db.from("exam_attempts").select("id, started_at, percentage, exam_id").gte("started_at", since.toISOString()).order("started_at").order("id").range(from, to));
	const days = [];
	for (let i = 0; i < 14; i++) {
		const key = new Date(since.getTime() + i * 864e5).toISOString().slice(0, 10);
		days.push({
			day: key.slice(5),
			attempts: recentAttempts.filter((a) => a.started_at.slice(0, 10) === key).length
		});
	}
	const allScored = await allRows((from, to) => db.from("exam_attempts").select("id, exam_id, percentage").not("percentage", "is", null).order("id").range(from, to));
	const { data: examRows } = await db.from("exams").select("id, subject, status").limit(1e3);
	const subjectMap = /* @__PURE__ */ new Map();
	for (const a of allScored) {
		const subject = examRows?.find((e) => e.id === a.exam_id)?.subject ?? "General";
		subjectMap.set(subject, [...subjectMap.get(subject) ?? [], a.percentage ?? 0]);
	}
	const statusCounts = [
		"draft",
		"published",
		"closed"
	].map((status) => ({
		status,
		count: (examRows ?? []).filter((e) => e.status === status).length
	}));
	const { data: logs } = await db.from("audit_logs").select("id, actor_label, action, details, created_at").order("created_at", { ascending: false }).limit(8);
	const { data: pending } = await db.from("profiles").select("id, full_name, email, institution, subject, created_at").eq("requested_role", "teacher").eq("teacher_approved", false).order("created_at").limit(20);
	return {
		totals: {
			students,
			teachers,
			pendingTeachers,
			exams,
			published,
			attempts,
			live,
			openFeedback,
			suspended
		},
		days,
		subjects: [...subjectMap.entries()].map(([subject, list]) => ({
			subject,
			average: Math.round(list.reduce((s, p) => s + p, 0) / list.length),
			attempts: list.length
		})),
		statusCounts,
		logs: logs ?? [],
		pending: pending ?? []
	};
});
var listUsers_createServerFn_handler = createServerRpc({
	id: "ae1d531e1714d053869d1e069815a71e199346ef621d80ab0f46be85080718ab",
	name: "listUsers",
	filename: "src/lib/admin.functions.ts"
}, (opts) => listUsers.__executeServer(opts));
var listUsers = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	search: string().trim().max(80),
	role: _enum([
		"all",
		"student",
		"teacher",
		"admin",
		"pending"
	]),
	page: number().int().min(1).max(1e4)
}).parse(d)).handler(listUsers_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	const size = 20;
	let ids = null;
	if (data.role === "student" || data.role === "teacher" || data.role === "admin") {
		ids = (await allRows((from, to) => db.from("user_roles").select("id, user_id").eq("role", data.role).order("id").range(from, to))).map((r) => r.user_id);
		if (!ids.length) return {
			users: [],
			total: 0,
			page: 1,
			pages: 1
		};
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
				id: p.id,
				name: p.full_name,
				email: p.email,
				institution: p.institution,
				status: p.status,
				createdAt: p.created_at,
				extraTimePercent: p.extra_time_percent,
				accommodationNotes: p.accommodation_notes,
				role: mine.includes("admin") ? "admin" : mine.includes("teacher") ? "teacher" : mine.includes("student") ? "student" : "pending"
			};
		}),
		total: count ?? 0,
		page: data.page,
		pages: Math.max(1, Math.ceil((count ?? 0) / size))
	};
});
var approveTeacher_createServerFn_handler = createServerRpc({
	id: "3a616edf37e6ad6662481149e8d50196e320bea8cb6786fa01fcad673152d3c9",
	name: "approveTeacher",
	filename: "src/lib/admin.functions.ts"
}, (opts) => approveTeacher.__executeServer(opts));
var approveTeacher = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	approve: boolean()
}).parse(d)).handler(approveTeacher_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	const profile = must(await db.from("profiles").select("id, full_name, requested_role").eq("id", data.id).maybeSingle(), "User not found");
	if (profile.requested_role !== "teacher") throw new Error("This person did not register as a teacher.");
	if (data.approve) {
		const { error } = await db.from("user_roles").upsert({
			user_id: data.id,
			role: "teacher"
		}, { onConflict: "user_id,role" });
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
var setUserStatus_createServerFn_handler = createServerRpc({
	id: "8abbca95dd06ff5bf0ec2d1b4a08d3f62ab876a7bff675e4310982a23d9e1e80",
	name: "setUserStatus",
	filename: "src/lib/admin.functions.ts"
}, (opts) => setUserStatus.__executeServer(opts));
var setUserStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	status: _enum(["active", "suspended"])
}).parse(d)).handler(setUserStatus_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	if (data.id === context.userId) throw new Error("You cannot suspend your own account.");
	const profile = must(await db.from("profiles").update({ status: data.status }).eq("id", data.id).select("full_name").single(), "User not found");
	await audit(context.userId, data.status === "suspended" ? "user.suspended" : "user.reactivated", "user", data.id, { name: profile.full_name });
	return { ok: true };
});
var setAccommodation_createServerFn_handler = createServerRpc({
	id: "0dc8332588e4b71fd22cb21fad84545245031b1c03dc9c3c1a64bd682a826185",
	name: "setAccommodation",
	filename: "src/lib/admin.functions.ts"
}, (opts) => setAccommodation.__executeServer(opts));
var setAccommodation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	extraTimePercent: number().int().min(0).max(200),
	notes: string().trim().max(500)
}).parse(d)).handler(setAccommodation_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	const profile = must(await db.from("profiles").update({
		extra_time_percent: data.extraTimePercent,
		accommodation_notes: data.notes
	}).eq("id", data.id).select("full_name").single(), "User not found");
	await audit(context.userId, "accommodation.updated", "user", data.id, {
		name: profile.full_name,
		extra_time_percent: data.extraTimePercent
	});
	await notify(data.id, "Exam accommodation updated", data.extraTimePercent ? `You now receive ${data.extraTimePercent} percent extra time in every exam.` : "Your extra time allowance was removed.");
	return { ok: true };
});
var createUser_createServerFn_handler = createServerRpc({
	id: "8a5ab6eb44ff34933514cd80eaebb5275eb142a889e28cbb625bede6478204b6",
	name: "createUser",
	filename: "src/lib/admin.functions.ts"
}, (opts) => createUser.__executeServer(opts));
var createUser = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	email: string().trim().email("Enter a valid email address").max(200),
	password: string().min(8, "The password needs at least 8 characters").max(72),
	fullName: string().trim().min(2, "Enter the person's name").max(100),
	role: _enum([
		"student",
		"teacher",
		"admin"
	]),
	institution: string().trim().max(150)
}).parse(d)).handler(createUser_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	const { data: created, error } = await db.auth.admin.createUser({
		email: data.email,
		password: data.password,
		email_confirm: true,
		user_metadata: {
			full_name: data.fullName,
			institution: data.institution,
			requested_role: data.role === "teacher" ? "teacher" : "student"
		}
	});
	if (error || !created.user) throw new Error(error?.message.includes("already") ? "An account with this email already exists." : "Could not create the account.");
	const id = created.user.id;
	if (data.role === "teacher") {
		await db.from("user_roles").upsert({
			user_id: id,
			role: "teacher"
		}, { onConflict: "user_id,role" });
		await db.from("profiles").update({ teacher_approved: true }).eq("id", id);
	}
	if (data.role === "admin") {
		await db.from("user_roles").delete().eq("user_id", id);
		await db.from("user_roles").insert({
			user_id: id,
			role: "admin"
		});
		await db.from("profiles").update({ requested_role: "admin" }).eq("id", id);
	}
	await audit(context.userId, "user.created", "user", id, {
		name: data.fullName,
		role: data.role
	});
	return { id };
});
var deleteUser_createServerFn_handler = createServerRpc({
	id: "5f15d9c6194c3264109b1c81741c60a8654b66a5caffc1ee319315a3a983394e",
	name: "deleteUser",
	filename: "src/lib/admin.functions.ts"
}, (opts) => deleteUser.__executeServer(opts));
var deleteUser = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(deleteUser_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	if (data.id === context.userId) throw new Error("You cannot delete your own account.");
	const { data: profile } = await db.from("profiles").select("full_name").eq("id", data.id).maybeSingle();
	const { error } = await db.auth.admin.deleteUser(data.id);
	if (error) throw new Error("Could not delete the account.");
	await audit(context.userId, "user.deleted", "user", data.id, { name: profile?.full_name ?? "" });
	return { ok: true };
});
var listAllExams_createServerFn_handler = createServerRpc({
	id: "6b82a28f08c03401eb4edb994d2178639fb710e4bd7457b991b185fa2d061b7f",
	name: "listAllExams",
	filename: "src/lib/admin.functions.ts"
}, (opts) => listAllExams.__executeServer(opts));
var listAllExams = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listAllExams_createServerFn_handler, async ({ context }) => {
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
			id: e.id,
			title: e.title,
			subject: e.subject,
			mode: e.mode,
			status: e.status,
			durationMinutes: e.duration_minutes,
			createdAt: e.created_at,
			teacher: teachers?.find((t) => t.id === e.teacher_id)?.full_name ?? "Teacher",
			questions: questions.filter((q) => q.exam_id === e.id).length,
			attempts: mine.length,
			live: mine.filter((a) => a.status === "in_progress").length,
			average: scored.length ? Math.round(scored.reduce((s, a) => s + (a.percentage ?? 0), 0) / scored.length) : null
		};
	});
});
var listAuditLogs_createServerFn_handler = createServerRpc({
	id: "775721d220476296bc72ca17a9898845ef187368bc2dc44a284a90c53297939b",
	name: "listAuditLogs",
	filename: "src/lib/admin.functions.ts"
}, (opts) => listAuditLogs.__executeServer(opts));
var listAuditLogs = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	search: string().trim().max(80),
	page: number().int().min(1).max(1e5)
}).parse(d)).handler(listAuditLogs_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	const size = 25;
	let q = db.from("audit_logs").select("*", { count: "exact" });
	if (data.search) {
		const term = data.search.replace(/[%,()]/g, " ");
		q = q.or(`action.ilike.%${term}%,actor_label.ilike.%${term}%`);
	}
	const { data: rows, count, error } = await q.order("created_at", { ascending: false }).order("id").range((data.page - 1) * size, data.page * size - 1);
	if (error) throw new Error("Could not load the activity log");
	return {
		logs: (rows ?? []).map((r) => ({
			id: r.id,
			actor: r.actor_label,
			action: r.action,
			entityType: r.entity_type,
			details: JSON.stringify(r.details),
			createdAt: r.created_at
		})),
		total: count ?? 0,
		pages: Math.max(1, Math.ceil((count ?? 0) / size))
	};
});
var getSystemSettings_createServerFn_handler = createServerRpc({
	id: "08198d3c1ebaa929b44767d01cf350d86bfa032ec6a23dc008f831d1590d599c",
	name: "getSystemSettings",
	filename: "src/lib/admin.functions.ts"
}, (opts) => getSystemSettings.__executeServer(opts));
var getSystemSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getSystemSettings_createServerFn_handler, async ({ context }) => {
	await requireRole(context, ["admin"]);
	const s = must(await db.from("system_settings").select("*").eq("id", 1).maybeSingle(), "Could not load settings");
	const langs = array(object({
		code: string(),
		label: string(),
		enabled: boolean()
	})).safeParse(s.languages);
	return {
		registrationOpen: s.registration_open,
		languages: langs.success ? langs.data : [],
		defaultSpeechRate: s.default_speech_rate,
		defaultFontScale: s.default_font_scale,
		defaultHighContrast: s.default_high_contrast,
		defaultTimerAnnounceMinutes: s.default_timer_announce_minutes,
		sessionTimeoutMinutes: s.session_timeout_minutes,
		supportMessage: s.support_message
	};
});
var saveSystemSettings_createServerFn_handler = createServerRpc({
	id: "23bf05829eccd169e6d9b90649789746190a3a4e315249188277a562702b61ba",
	name: "saveSystemSettings",
	filename: "src/lib/admin.functions.ts"
}, (opts) => saveSystemSettings.__executeServer(opts));
var saveSystemSettings = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	registrationOpen: boolean(),
	languages: array(object({
		code: string().trim().min(2).max(12),
		label: string().trim().min(2).max(40),
		enabled: boolean()
	})).min(1).max(40),
	defaultSpeechRate: number().min(.5).max(2),
	defaultFontScale: number().min(.85).max(2),
	defaultHighContrast: boolean(),
	defaultTimerAnnounceMinutes: number().int().min(0).max(60),
	sessionTimeoutMinutes: number().int().min(5).max(480),
	supportMessage: string().trim().max(300)
}).parse(d)).handler(saveSystemSettings_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	if (!data.languages.some((l) => l.enabled)) throw new Error("Keep at least one language enabled.");
	must(await db.from("system_settings").update({
		registration_open: data.registrationOpen,
		languages: data.languages,
		default_speech_rate: data.defaultSpeechRate,
		default_font_scale: data.defaultFontScale,
		default_high_contrast: data.defaultHighContrast,
		default_timer_announce_minutes: data.defaultTimerAnnounceMinutes,
		session_timeout_minutes: data.sessionTimeoutMinutes,
		support_message: data.supportMessage,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", 1).select("id").single(), "Could not save settings");
	await audit(context.userId, "settings.updated", "settings", "1");
	return { ok: true };
});
var listFeedback_createServerFn_handler = createServerRpc({
	id: "f747eeb8bde33c7989e40f0acd6fe57e0484cb854b952f10cc63511f6e6d6544",
	name: "listFeedback",
	filename: "src/lib/admin.functions.ts"
}, (opts) => listFeedback.__executeServer(opts));
var listFeedback = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ status: _enum([
	"all",
	"open",
	"in_progress",
	"resolved"
]) }).parse(d)).handler(listFeedback_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	let q = db.from("feedback").select("*").order("created_at", { ascending: false }).limit(200);
	if (data.status !== "all") q = q.eq("status", data.status);
	const rows = must(await q, "Could not load feedback");
	const ids = [...new Set(rows.map((r) => r.user_id))];
	const { data: people } = ids.length ? await db.from("profiles").select("id, full_name, email").in("id", ids) : { data: [] };
	return rows.map((r) => ({
		id: r.id,
		category: r.category,
		subject: r.subject,
		message: r.message,
		status: r.status,
		response: r.admin_response,
		createdAt: r.created_at,
		from: people?.find((p) => p.id === r.user_id)?.full_name ?? "User",
		email: people?.find((p) => p.id === r.user_id)?.email ?? ""
	}));
});
var respondFeedback_createServerFn_handler = createServerRpc({
	id: "7132a0b87e5ca1906e65d0bde22e0f8d1da2357280ce20fac7a7d38e7daba055",
	name: "respondFeedback",
	filename: "src/lib/admin.functions.ts"
}, (opts) => respondFeedback.__executeServer(opts));
var respondFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	status: _enum([
		"open",
		"in_progress",
		"resolved"
	]),
	response: string().trim().max(2e3)
}).parse(d)).handler(respondFeedback_createServerFn_handler, async ({ data, context }) => {
	await requireRole(context, ["admin"]);
	const row = must(await db.from("feedback").update({
		status: data.status,
		admin_response: data.response,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", data.id).select("user_id, subject").single(), "Message not found");
	if (data.response) await notify(row.user_id, "Support replied", `We replied to "${row.subject}".`);
	await audit(context.userId, "feedback.updated", "feedback", data.id, { status: data.status });
	return { ok: true };
});
//#endregion
export { approveTeacher_createServerFn_handler, createUser_createServerFn_handler, deleteUser_createServerFn_handler, getAdminDashboard_createServerFn_handler, getSystemSettings_createServerFn_handler, listAllExams_createServerFn_handler, listAuditLogs_createServerFn_handler, listFeedback_createServerFn_handler, listUsers_createServerFn_handler, respondFeedback_createServerFn_handler, saveSystemSettings_createServerFn_handler, setAccommodation_createServerFn_handler, setUserStatus_createServerFn_handler };
