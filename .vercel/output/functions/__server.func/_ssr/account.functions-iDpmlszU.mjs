import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwZA9Nsm.mjs";
import { a as object, i as number, o as string, r as boolean, t as _enum } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/account.functions-iDpmlszU.js
var getPublicInfo = createServerFn({ method: "GET" }).handler(createSsrRpc("b4819f00517ccd474145d8b24d5542c39ac815eb47ece8d36435a25a5bbff816"));
var getMe = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("5e81144bfa029d96799874f7342d736092dbc1a9f0223f3904e388644e645291"));
var updateProfile = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	full_name: string().trim().min(2, "Enter your full name").max(100),
	institution: string().trim().max(150),
	grade: string().trim().max(50),
	subject: string().trim().max(100),
	language: string().trim().min(2).max(12)
}).parse(d)).handler(createSsrRpc("6010c91ceab54cf72681791fd6703c7b0848a1a9f6d08afc04090bf7e1cd43b7"));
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
var savePreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => prefsSchema.parse(d)).handler(createSsrRpc("fc843b143cca0dfa88d072d9f53aa496ea1819160d136cd21d91b1e62158b6cd"));
var listNotifications = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("8690a23798646c26664a980b4100dfdbf3bc122591a138a968f649f83c6fb76e"));
var markNotificationsRead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("c87ea2d8ea7b5701200fb3d9a67d099edd07cf7c7c4e6d40f22e6d358e6f4a86"));
var submitFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	category: _enum([
		"feedback",
		"complaint",
		"accessibility",
		"technical"
	]),
	subject: string().trim().min(3, "Add a short subject").max(120),
	message: string().trim().min(10, "Describe the issue in at least 10 characters").max(2e3)
}).parse(d)).handler(createSsrRpc("740187cd9b4283340c4681baa4cdfb0722eaadcc92f482242301136518f17074"));
var listMyFeedback = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("45ae6ed360875fb847d5b1f94e2dad9de2608433075d6cc3606ea7fdec9f3a91"));
var askAssistant = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ question: string().trim().min(2).max(400) }).parse(d)).handler(createSsrRpc("915232b04eddabbcfaf7ffec35a2e144134f2e273d01499cf8303373bf72056b"));
var translateText = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	examId: string().uuid(),
	language: string().trim().min(2).max(40)
}).parse(d)).handler(createSsrRpc("2120df7f3fcfbcc3d22aa4a3d6e5867062ebe061b8972061c3e846b216644c20"));
/** Stores the voice language chosen from the voice controls or by a spoken command. */
var setMyLanguage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ language: _enum(["en-IN", "hi-IN"]) }).parse(d)).handler(createSsrRpc("7a2c298849d15792cc1c1207ade3240eb74c2207e4cf33861e6acd844b69bf69"));
//#endregion
export { listNotifications as a, setMyLanguage as c, updateProfile as d, listMyFeedback as i, submitFeedback as l, getMe as n, markNotificationsRead as o, getPublicInfo as r, savePreferences as s, askAssistant as t, translateText as u };
