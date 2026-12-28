import { _ as lazyRouteComponent, q as redirect, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { o as resultQuery } from "./queries-C338C8g7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/submitted._attemptId-BgWMA14T.js
var $$splitComponentImporter = () => import("./submitted._attemptId-KIK_iTu5.mjs");
var Route = createFileRoute("/_authenticated/submitted/$attemptId")({
	head: () => ({ meta: [
		{ title: "Exam submitted – DRISHTI" },
		{
			name: "description",
			content: "Your exam was submitted."
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
	loader: async ({ context, params }) => {
		await context.queryClient.invalidateQueries({ queryKey: ["student"] });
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
