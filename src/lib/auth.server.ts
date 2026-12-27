import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Role } from "./types";

export const db = supabaseAdmin;

export interface AuthCtx {
  supabase: SupabaseClient<Database>;
  userId: string;
}

export async function getRoles(ctx: AuthCtx): Promise<Role[]> {
  const { data, error } = await ctx.supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", ctx.userId);

  if (error) {
    console.error("User roles error:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });

    throw new Error("Could not verify your account. Please sign in again.");
  }

  return (data ?? []).map((r) => r.role);
}

export async function requireRole(
  ctx: AuthCtx,
  allowed: Role[]
): Promise<Role[]> {
  const roles = await getRoles(ctx);

  if (!roles.some((r) => allowed.includes(r))) {
    throw new Error("You do not have permission to do this.");
  }

  const { data: profile } = await db
    .from("profiles")
    .select("status")
    .eq("id", ctx.userId)
    .maybeSingle();

  if (!profile || profile.status !== "active") {
    throw new Error(
      "Your account is suspended. Please contact the administrator."
    );
  }

  return roles;
}

export async function audit(
  actorId: string | null,
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, Json> = {}
): Promise<void> {
  let label = "System";

  if (actorId) {
    const { data } = await db
      .from("profiles")
      .select("full_name, email")
      .eq("id", actorId)
      .maybeSingle();

    label = data?.full_name || data?.email || "Unknown";
  }

  const { error } = await db.from("audit_logs").insert({
    actor_id: actorId,
    actor_label: label,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
  });

  if (error) console.error("audit log failed", error.message);
}

export async function notify(
  userId: string,
  title: string,
  body: string
): Promise<void> {
  const { error } = await db
    .from("notifications")
    .insert({ user_id: userId, title, body });

  if (error) console.error("notification failed", error.message);
}

export function must<T>(
  res: { data: T; error: { message: string } | null },
  what = "Request failed"
): NonNullable<T> {
  if (res.error) {
    console.error(what, res.error.message);
    throw new Error(what);
  }

  if (res.data === null || res.data === undefined) {
    throw new Error(what);
  }

  return res.data;
}