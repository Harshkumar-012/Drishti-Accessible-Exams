import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { a as liveQuery } from "./teacher-queries-DqLyjhgP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams._examId.live-CfNryd91.js
var $$splitComponentImporter = () => import("./teacher.exams._examId.live-Cxclb0kZ.mjs");
var Route = createFileRoute("/_authenticated/teacher/exams/$examId/live")({
	head: () => ({ meta: [{ title: "Live progress – DRISHTI" }, {
		name: "description",
		content: "Follow students while they take the exam."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
	loader: ({ context, params }) => context.queryClient.ensureQueryData(liveQuery(params.examId)),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
