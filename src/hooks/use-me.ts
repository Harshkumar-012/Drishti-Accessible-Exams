import { queryOptions, useQueryClient, useSuspenseQuery, type QueryClient } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";
import { useCallback, useRef } from "react";
import { getMe, savePreferences } from "@/lib/account.functions";
import { usePrefs } from "@/components/prefs-provider";
import type { Prefs, Role } from "@/lib/types";

export const meQuery = queryOptions({ queryKey: ["me"], queryFn: () => getMe(), staleTime: 60_000 });

export function useMe() {
  return useSuspenseQuery(meQuery).data;
}

/**
 * Route guard for pages under the signed-in area. Pending teachers and suspended accounts are
 * sent to the account status page; a wrong role goes back to the dashboard. Server functions
 * repeat the role check, so this only decides which page is shown.
 */
export async function guard(queryClient: QueryClient, roles?: Role[]) {
  const me = await queryClient.ensureQueryData(meQuery);
  if (me.suspended || me.role === "pending") throw redirect({ to: "/account-status" });
  if (roles && !roles.includes(me.role)) throw redirect({ to: "/dashboard" });
  return me;
}

/** Applies a preference change on this device at once and stores it on the account shortly after. */
export function useSavePrefs() {
  const { prefs, setPrefs } = usePrefs();
  const queryClient = useQueryClient();
  const timer = useRef<number | null>(null);
  const latest = useRef(prefs);
  latest.current = prefs;
  return useCallback(
    (next: Partial<Prefs>) => {
      const merged = { ...latest.current, ...next };
      latest.current = merged;
      setPrefs(next);
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        savePreferences({ data: merged })
          .then(() => queryClient.setQueryData(meQuery.queryKey, (old) => (old ? { ...old, prefs: merged } : old)))
          .catch(() => undefined);
      }, 500);
    },
    [setPrefs, queryClient],
  );
}
