import { a as TSS_SERVER_FUNCTION } from "./createServerFn-2udDiHDd.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth.server-CmDwVhoS.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function isNewSupabaseApiKey(value) {
	return value.startsWith("sb_publishable_") || value.startsWith("sb_secret_");
}
function createSupabaseFetch(supabaseKey) {
	return (input, init) => {
		const headers = new Headers(typeof Request !== "undefined" && input instanceof Request ? input.headers : void 0);
		if (init?.headers) new Headers(init.headers).forEach((value, key) => headers.set(key, value));
		if (isNewSupabaseApiKey(supabaseKey) && headers.get("Authorization") === `Bearer ${supabaseKey}`) headers.delete("Authorization");
		headers.set("apikey", supabaseKey);
		return fetch(input, {
			...init,
			headers
		});
	};
}
function createSupabaseAdminClient() {
	const SUPABASE_URL = process.env["SUPABASE_URL"];
	const SUPABASE_SERVICE_ROLE_KEY = process.env["SUPABASE_SERVICE_ROLE_KEY"];
	if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
		const message = `Missing Supabase environment variable(s): ${[...!SUPABASE_URL ? ["SUPABASE_URL"] : [], ...!SUPABASE_SERVICE_ROLE_KEY ? ["SUPABASE_SERVICE_ROLE_KEY"] : []].join(", ")}. Connect Supabase in Lovable Cloud.`;
		console.error(`[Supabase] ${message}`);
		throw new Error(message);
	}
	return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
		global: { fetch: createSupabaseFetch(SUPABASE_SERVICE_ROLE_KEY) },
		auth: {
			storage: void 0,
			persistSession: false,
			autoRefreshToken: false
		}
	});
}
var _supabaseAdmin;
var db = new Proxy({}, { get(_, prop, receiver) {
	if (!_supabaseAdmin) _supabaseAdmin = createSupabaseAdminClient();
	return Reflect.get(_supabaseAdmin, prop, receiver);
} });
async function getRoles(ctx) {
	const { data, error } = await ctx.supabase.from("user_roles").select("role").eq("user_id", ctx.userId);
	if (error) {
		console.error("User roles error:", {
			code: error.code,
			message: error.message,
			details: error.details,
			hint: error.hint
		});
		throw new Error("Could not verify your account. Please sign in again.");
	}
	return (data ?? []).map((r) => r.role);
}
async function requireRole(ctx, allowed) {
	const roles = await getRoles(ctx);
	if (!roles.some((r) => allowed.includes(r))) throw new Error("You do not have permission to do this.");
	const { data: profile } = await db.from("profiles").select("status").eq("id", ctx.userId).maybeSingle();
	if (!profile || profile.status !== "active") throw new Error("Your account is suspended. Please contact the administrator.");
	return roles;
}
async function audit(actorId, action, entityType, entityId, details = {}) {
	let label = "System";
	if (actorId) {
		const { data } = await db.from("profiles").select("full_name, email").eq("id", actorId).maybeSingle();
		label = data?.full_name || data?.email || "Unknown";
	}
	const { error } = await db.from("audit_logs").insert({
		actor_id: actorId,
		actor_label: label,
		action,
		entity_type: entityType,
		entity_id: entityId,
		details
	});
	if (error) console.error("audit log failed", error.message);
}
async function notify(userId, title, body) {
	const { error } = await db.from("notifications").insert({
		user_id: userId,
		title,
		body
	});
	if (error) console.error("notification failed", error.message);
}
function must(res, what = "Request failed") {
	if (res.error) {
		console.error(what, res.error.message);
		throw new Error(what);
	}
	if (res.data === null || res.data === void 0) throw new Error(what);
	return res.data;
}
//#endregion
export { must as a, getRoles as i, createServerRpc as n, notify as o, db as r, requireRole as s, audit as t };
