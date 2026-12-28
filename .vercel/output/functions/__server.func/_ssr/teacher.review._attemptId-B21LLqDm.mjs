import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { o as reviewQuery } from "./teacher-queries-DqLyjhgP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.review._attemptId-B21LLqDm.js
var $$splitComponentImporter = () => import("./teacher.review._attemptId-CR6faUWe.mjs");
var Route = createFileRoute("/_authenticated/teacher/review/$attemptId")({
	head: () => ({ meta: [{ title: "Review answers – DRISHTI" }, {
		name: "description",
		content: "Review and mark a student's answers."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
	loader: ({ context, params }) => context.queryClient.ensureQueryData(reviewQuery(params.attemptId)),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
