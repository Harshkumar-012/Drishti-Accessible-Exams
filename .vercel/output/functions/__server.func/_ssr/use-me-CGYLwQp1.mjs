import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { q as redirect } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as usePrefs } from "./prefs-provider-WcR2B4zf.mjs";
import { n as getMe, s as savePreferences } from "./account.functions-iDpmlszU.mjs";
import { n as queryOptions, o as useQueryClient, r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/use-me-CGYLwQp1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var meQuery = queryOptions({
	queryKey: ["me"],
	queryFn: () => getMe(),
	staleTime: 6e4
});
function useMe() {
	return useSuspenseQuery(meQuery).data;
}
/**
* Route guard for pages under the signed-in area. Pending teachers and suspended accounts are
* sent to the account status page; a wrong role goes back to the dashboard. Server functions
* repeat the role check, so this only decides which page is shown.
*/
async function guard(queryClient, roles) {
	const me = await queryClient.ensureQueryData(meQuery);
	if (me.suspended || me.role === "pending") throw redirect({ to: "/account-status" });
	if (roles && !roles.includes(me.role)) throw redirect({ to: "/dashboard" });
	return me;
}
/** Applies a preference change on this device at once and stores it on the account shortly after. */
function useSavePrefs() {
	const { prefs, setPrefs } = usePrefs();
	const queryClient = useQueryClient();
	const timer = (0, import_react.useRef)(null);
	const latest = (0, import_react.useRef)(prefs);
	latest.current = prefs;
	return (0, import_react.useCallback)((next) => {
		const merged = {
			...latest.current,
			...next
		};
		latest.current = merged;
		setPrefs(next);
		if (timer.current) window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => {
			savePreferences({ data: merged }).then(() => queryClient.setQueryData(meQuery.queryKey, (old) => old ? {
				...old,
				prefs: merged
			} : old)).catch(() => void 0);
		}, 500);
	}, [setPrefs, queryClient]);
}
//#endregion
export { useSavePrefs as i, meQuery as n, useMe as r, guard as t };
