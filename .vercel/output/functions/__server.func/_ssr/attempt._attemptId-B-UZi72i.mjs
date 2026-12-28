import { _ as lazyRouteComponent, q as redirect, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { t as attemptQuery } from "./queries-C338C8g7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/attempt._attemptId-B-UZi72i.js
var $$splitComponentImporter = () => import("./attempt._attemptId-CoJDEjXA.mjs");
var Route = createFileRoute("/_authenticated/attempt/$attemptId")({
	head: () => ({ meta: [
		{ title: "Exam in progress – DRISHTI" },
		{
			name: "description",
			content: "Live accessible examination."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
	loader: async ({ context, params }) => {
		if (!(await context.queryClient.fetchQuery(attemptQuery(params.attemptId))).open) throw redirect({
			to: "/submitted/$attemptId",
			params: { attemptId: params.attemptId }
		});
		return null;
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
