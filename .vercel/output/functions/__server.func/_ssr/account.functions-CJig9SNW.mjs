import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { a as object, i as number, n as array, o as string, r as boolean, t as _enum } from "../_libs/zod.mjs";
import { a as must, i as getRoles, n as createServerRpc, r as db, t as audit } from "./auth.server-CmDwVhoS.mjs";
import { n as aiText } from "./ai.server-CUf2kA1d.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/account.functions-CJig9SNW.js
/** Signed-out reads: publishable key only, limited by the public read rules in the database. */
function publicClient() {
	const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
	return createClient(process.env["SUPABASE_URL"], key, {
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		},
		global: { fetch: (input, init) => {
			const h = new Headers(init?.headers);
			if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
			h.set("apikey", key);
			return fetch(input, {
				...init,
				headers: h
			});
		} }
	});
}
var DEFAULT_LANGS = [{
	code: "en-IN",
	label: "English (India)",
	enabled: true
}];
function parseLanguages(value) {
	const parsed = array(object({
		code: string(),
		label: string(),
		enabled: boolean()
	})).safeParse(value);
	return parsed.success && parsed.data.length ? parsed.data : DEFAULT_LANGS;
}
var getPublicInfo_createServerFn_handler = createServerRpc({
	id: "b4819f00517ccd474145d8b24d5542c39ac815eb47ece8d36435a25a5bbff816",
	name: "getPublicInfo",
	filename: "src/lib/account.functions.ts"
}, (opts) => getPublicInfo.__executeServer(opts));
var getPublicInfo = createServerFn({ method: "GET" }).handler(getPublicInfo_createServerFn_handler, async () => {
	const pub = publicClient();
	const [stats, settings] = await Promise.all([pub.rpc("public_stats"), pub.from("system_settings").select("registration_open, languages, support_message").eq("id", 1).maybeSingle()]);
	const s = object({
		students: number(),
		teachers: number(),
		exams: number(),
		attempts: number(),
		answers: number()
	}).safeParse(stats.data);
	return {
		stats: s.success ? s.data : {
			students: 0,
			teachers: 0,
			exams: 0,
			attempts: 0,
			answers: 0
		},
		registrationOpen: settings.data?.registration_open ?? true,
		languages: parseLanguages(settings.data?.languages).filter((l) => l.enabled)
	};
});
var getMe_createServerFn_handler = createServerRpc({
	id: "5e81144bfa029d96799874f7342d736092dbc1a9f0223f3904e388644e645291",
	name: "getMe",
	filename: "src/lib/account.functions.ts"
}, (opts) => getMe.__executeServer(opts));
var getMe = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(getMe_createServerFn_handler, async ({ context }) => {
	const roles = await getRoles(context);
	const profile = must(await db.from("profiles").select("*").eq("id", context.userId).maybeSingle(), "Your profile could not be loaded");
	const { data: prefsRow } = await db.from("accessibility_preferences").select("*").eq("user_id", context.userId).maybeSingle();
	const settings = must(await db.from("system_settings").select("*").eq("id", 1).maybeSingle(), "Settings could not be loaded");
	const { count } = await db.from("notifications").select("id", {
		count: "exact",
		head: true
	}).eq("user_id", context.userId).eq("read", false);
	const role = roles.includes("admin") ? "admin" : roles.includes("teacher") ? "teacher" : roles.includes("student") ? "student" : "pending";
	const prefs = prefsRow ? {
		theme: prefsRow.theme,
		high_contrast: prefsRow.high_contrast,
		font_scale: prefsRow.font_scale,
		spacing: prefsRow.spacing,
		reduced_motion: prefsRow.reduced_motion,
		voice_enabled: prefsRow.voice_enabled,
		continuous_listening: prefsRow.continuous_listening,
		auto_read: prefsRow.auto_read,
		confirm_actions: prefsRow.confirm_actions,
		speech_rate: prefsRow.speech_rate,
		speech_pitch: prefsRow.speech_pitch,
		speech_volume: prefsRow.speech_volume,
		voice_uri: prefsRow.voice_uri,
		timer_announce_minutes: prefsRow.timer_announce_minutes
	} : null;
	return {
		id: context.userId,
		role,
		suspended: profile.status !== "active",
		profile: {
			email: profile.email,
			full_name: profile.full_name,
			institution: profile.institution,
			grade: profile.grade,
			subject: profile.subject,
			language: profile.language,
			extra_time_percent: profile.extra_time_percent,
			accommodation_notes: profile.accommodation_notes,
			requested_role: profile.requested_role,
			created_at: profile.created_at
		},
		prefs,
		unread: count ?? 0,
		settings: {
			languages: parseLanguages(settings.languages),
			sessionTimeoutMinutes: settings.session_timeout_minutes,
			supportMessage: settings.support_message
		}
	};
});
var updateProfile_createServerFn_handler = createServerRpc({
	id: "6010c91ceab54cf72681791fd6703c7b0848a1a9f6d08afc04090bf7e1cd43b7",
	name: "updateProfile",
	filename: "src/lib/account.functions.ts"
}, (opts) => updateProfile.__executeServer(opts));
var updateProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	full_name: string().trim().min(2, "Enter your full name").max(100),
	institution: string().trim().max(150),
	grade: string().trim().max(50),
	subject: string().trim().max(100),
	language: string().trim().min(2).max(12)
}).parse(d)).handler(updateProfile_createServerFn_handler, async ({ data, context }) => {
	const { error } = await db.from("profiles").update({
		...data,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", context.userId);
	if (error) throw new Error("Could not save your profile.");
	await audit(context.userId, "profile.updated", "user", context.userId);
	return { ok: true };
});
var prefsSchema = object({
	theme: _enum(["light", "dark"]),
	high_contrast: boolean(),
	font_scale: number().min(.85).max(2),
	spacing: _enum([
		"normal",
		"relaxed",
		"wide"
	]),
	reduced_motion: boolean(),
	voice_enabled: boolean(),
	continuous_listening: boolean(),
	auto_read: boolean(),
	confirm_actions: boolean(),
	speech_rate: number().min(.5).max(2),
	speech_pitch: number().min(0).max(2),
	speech_volume: number().min(0).max(1),
	voice_uri: string().max(300),
	timer_announce_minutes: number().int().min(0).max(60)
});
var savePreferences_createServerFn_handler = createServerRpc({
	id: "fc843b143cca0dfa88d072d9f53aa496ea1819160d136cd21d91b1e62158b6cd",
	name: "savePreferences",
	filename: "src/lib/account.functions.ts"
}, (opts) => savePreferences.__executeServer(opts));
var savePreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => prefsSchema.parse(d)).handler(savePreferences_createServerFn_handler, async ({ data, context }) => {
	const { error } = await db.from("accessibility_preferences").upsert({
		user_id: context.userId,
		...data,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	});
	if (error) throw new Error("Could not save your preferences.");
	return { ok: true };
});
var listNotifications_createServerFn_handler = createServerRpc({
	id: "8690a23798646c26664a980b4100dfdbf3bc122591a138a968f649f83c6fb76e",
	name: "listNotifications",
	filename: "src/lib/account.functions.ts"
}, (opts) => listNotifications.__executeServer(opts));
var listNotifications = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listNotifications_createServerFn_handler, async ({ context }) => {
	return must(await db.from("notifications").select("id, title, body, read, created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(30), "Could not load notifications");
});
var markNotificationsRead_createServerFn_handler = createServerRpc({
	id: "c87ea2d8ea7b5701200fb3d9a67d099edd07cf7c7c4e6d40f22e6d358e6f4a86",
	name: "markNotificationsRead",
	filename: "src/lib/account.functions.ts"
}, (opts) => markNotificationsRead.__executeServer(opts));
var markNotificationsRead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(markNotificationsRead_createServerFn_handler, async ({ context }) => {
	await db.from("notifications").update({ read: true }).eq("user_id", context.userId).eq("read", false);
	return { ok: true };
});
var submitFeedback_createServerFn_handler = createServerRpc({
	id: "740187cd9b4283340c4681baa4cdfb0722eaadcc92f482242301136518f17074",
	name: "submitFeedback",
	filename: "src/lib/account.functions.ts"
}, (opts) => submitFeedback.__executeServer(opts));
var submitFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	category: _enum([
		"feedback",
		"complaint",
		"accessibility",
		"technical"
	]),
	subject: string().trim().min(3, "Add a short subject").max(120),
	message: string().trim().min(10, "Describe the issue in at least 10 characters").max(2e3)
}).parse(d)).handler(submitFeedback_createServerFn_handler, async ({ data, context }) => {
	const row = must(await db.from("feedback").insert({
		user_id: context.userId,
		...data
	}).select("id").single(), "Could not send your message");
	await audit(context.userId, "feedback.submitted", "feedback", row.id, { category: data.category });
	return { id: row.id };
});
var listMyFeedback_createServerFn_handler = createServerRpc({
	id: "45ae6ed360875fb847d5b1f94e2dad9de2608433075d6cc3606ea7fdec9f3a91",
	name: "listMyFeedback",
	filename: "src/lib/account.functions.ts"
}, (opts) => listMyFeedback.__executeServer(opts));
var listMyFeedback = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listMyFeedback_createServerFn_handler, async ({ context }) => must(await db.from("feedback").select("id, category, subject, message, status, admin_response, created_at").eq("user_id", context.userId).order("created_at", { ascending: false }).limit(50), "Could not load your messages"));
var PORTAL_GUIDE = `You are the DRISHTI voice guide inside an accessible exam portal for blind and visually impaired students.
Answer in two to four short spoken sentences, plain text only, no lists or symbols.
You only explain how to use the portal: dashboard, exams, practice sets, results, history, profile, accessibility settings, voice settings, support, and the voice commands
(read question, next question, previous question, go to question number, select option A, start dictation, save answer, bookmark, time remaining, status, submit exam, help).
Keyboard shortcuts: Alt+V toggles the microphone, Alt+R reads the question, Alt+N next, Alt+P previous, Alt+T time remaining, Alt+S save, Alt+B bookmark, Alt+H help, Escape stops speech.
Never answer exam questions, subject questions, homework, or anything that could be a hint for a test. If asked, say that you can only help with using the portal.`;
var askAssistant_createServerFn_handler = createServerRpc({
	id: "915232b04eddabbcfaf7ffec35a2e144134f2e273d01499cf8303373bf72056b",
	name: "askAssistant",
	filename: "src/lib/account.functions.ts"
}, (opts) => askAssistant.__executeServer(opts));
var askAssistant = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ question: string().trim().min(2).max(400) }).parse(d)).handler(askAssistant_createServerFn_handler, async ({ data, context }) => {
	const { data: open } = await db.from("exam_attempts").select("id, exam_id").eq("student_id", context.userId).eq("status", "in_progress");
	if (open?.length) {
		const { data: exams } = await db.from("exams").select("id, mode").in("id", open.map((o) => o.exam_id));
		if (exams?.some((e) => e.mode === "exam")) return { answer: "The portal guide is not available while you have an exam in progress. Say help to hear the exam commands." };
	}
	return { answer: (await aiText(PORTAL_GUIDE, data.question)).trim() };
});
var translateText_createServerFn_handler = createServerRpc({
	id: "2120df7f3fcfbcc3d22aa4a3d6e5867062ebe061b8972061c3e846b216644c20",
	name: "translateText",
	filename: "src/lib/account.functions.ts"
}, (opts) => translateText.__executeServer(opts));
var translateText = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	language: string().trim().min(2).max(40)
}).parse(d)).handler(translateText_createServerFn_handler, async ({ data }) => {
	const exam = must(await db.from("exams").select("instructions, status").eq("id", data.examId).maybeSingle(), "Exam not found");
	if (exam.status === "draft" || !exam.instructions.trim()) throw new Error("There are no instructions to translate.");
	return { text: (await aiText(`Translate the exam instructions the user sends into ${data.language}. Keep the meaning exact, keep quoted voice commands in English, and reply with the translation only.`, exam.instructions)).trim() };
});
var setMyLanguage_createServerFn_handler = createServerRpc({
	id: "7a2c298849d15792cc1c1207ade3240eb74c2207e4cf33861e6acd844b69bf69",
	name: "setMyLanguage",
	filename: "src/lib/account.functions.ts"
}, (opts) => setMyLanguage.__executeServer(opts));
var setMyLanguage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ language: _enum(["en-IN", "hi-IN"]) }).parse(d)).handler(setMyLanguage_createServerFn_handler, async ({ data, context }) => {
	const { error } = await db.from("profiles").update({
		language: data.language,
		updated_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", context.userId);
	if (error) throw new Error("Could not save your language.");
	return { ok: true };
});
//#endregion
export { askAssistant_createServerFn_handler, getMe_createServerFn_handler, getPublicInfo_createServerFn_handler, listMyFeedback_createServerFn_handler, listNotifications_createServerFn_handler, markNotificationsRead_createServerFn_handler, savePreferences_createServerFn_handler, setMyLanguage_createServerFn_handler, submitFeedback_createServerFn_handler, translateText_createServerFn_handler, updateProfile_createServerFn_handler };
