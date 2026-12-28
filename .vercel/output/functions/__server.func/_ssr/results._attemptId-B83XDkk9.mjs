import { _ as lazyRouteComponent, q as redirect, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { o as resultQuery } from "./queries-C338C8g7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/results._attemptId-B83XDkk9.js
var $$splitComponentImporter = () => import("./results._attemptId-N2AoI19R.mjs");
var Route = createFileRoute("/_authenticated/results/$attemptId")({
	head: () => ({ meta: [
		{ title: "Result – DRISHTI" },
		{
			name: "description",
			content: "Your detailed exam result."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
	loader: async ({ context, params }) => {
		if (!(await context.queryClient.ensureQueryData(resultQuery(params.attemptId))).ready) throw redirect({
			to: "/attempt/$attemptId",
			params: { attemptId: params.attemptId }
		});
		return null;
	},
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
