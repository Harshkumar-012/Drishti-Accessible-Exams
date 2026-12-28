import { l as createServerFn } from "./createServerFn-2udDiHDd.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-4rHPtlDg.mjs";
import { t as createSsrRpc } from "./createSsrRpc-CwZA9Nsm.mjs";
import { a as object, i as number, n as array, o as string, r as boolean, t as _enum } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.functions-CCuwaSzE.js
var idInput = (d) => object({ id: string().uuid() }).parse(d);
var getAdminDashboard = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("bd91712aa12a864ae43341e860d6d1c64b91b59ae5ce60ea0dbdc10eee9819c1"));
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
}).parse(d)).handler(createSsrRpc("ae1d531e1714d053869d1e069815a71e199346ef621d80ab0f46be85080718ab"));
var approveTeacher = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	approve: boolean()
}).parse(d)).handler(createSsrRpc("3a616edf37e6ad6662481149e8d50196e320bea8cb6786fa01fcad673152d3c9"));
var setUserStatus = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	status: _enum(["active", "suspended"])
}).parse(d)).handler(createSsrRpc("8abbca95dd06ff5bf0ec2d1b4a08d3f62ab876a7bff675e4310982a23d9e1e80"));
var setAccommodation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	extraTimePercent: number().int().min(0).max(200),
	notes: string().trim().max(500)
}).parse(d)).handler(createSsrRpc("0dc8332588e4b71fd22cb21fad84545245031b1c03dc9c3c1a64bd682a826185"));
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
}).parse(d)).handler(createSsrRpc("8a5ab6eb44ff34933514cd80eaebb5275eb142a889e28cbb625bede6478204b6"));
var deleteUser = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator(idInput).handler(createSsrRpc("5f15d9c6194c3264109b1c81741c60a8654b66a5caffc1ee319315a3a983394e"));
var listAllExams = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("6b82a28f08c03401eb4edb994d2178639fb710e4bd7457b991b185fa2d061b7f"));
var listAuditLogs = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	search: string().trim().max(80),
	page: number().int().min(1).max(1e5)
}).parse(d)).handler(createSsrRpc("775721d220476296bc72ca17a9898845ef187368bc2dc44a284a90c53297939b"));
var getSystemSettings = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("08198d3c1ebaa929b44767d01cf350d86bfa032ec6a23dc008f831d1590d599c"));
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
}).parse(d)).handler(createSsrRpc("23bf05829eccd169e6d9b90649789746190a3a4e315249188277a562702b61ba"));
var listFeedback = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({ status: _enum([
	"all",
	"open",
	"in_progress",
	"resolved"
]) }).parse(d)).handler(createSsrRpc("f747eeb8bde33c7989e40f0acd6fe57e0484cb854b952f10cc63511f6e6d6544"));
var respondFeedback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => object({
	id: string().uuid(),
	status: _enum([
		"open",
		"in_progress",
		"resolved"
	]),
	response: string().trim().max(2e3)
}).parse(d)).handler(createSsrRpc("7132a0b87e5ca1906e65d0bde22e0f8d1da2357280ce20fac7a7d38e7daba055"));
//#endregion
export { getSystemSettings as a, listFeedback as c, saveSystemSettings as d, setAccommodation as f, getAdminDashboard as i, listUsers as l, createUser as n, listAllExams as o, setUserStatus as p, deleteUser as r, listAuditLogs as s, approveTeacher as t, respondFeedback as u };
