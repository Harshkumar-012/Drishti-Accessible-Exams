import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { r as examEditorQuery } from "./teacher-queries-DqLyjhgP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams._examId.index-CKLrdXId.js
var $$splitComponentImporter = () => import("./teacher.exams._examId.index-D_FfQoCb.mjs");
var Route = createFileRoute("/_authenticated/teacher/exams/$examId/")({
	head: () => ({ meta: [{ title: "Manage exam – DRISHTI" }, {
		name: "description",
		content: "Questions, settings and student assignment."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
	loader: ({ context, params }) => context.queryClient.ensureQueryData(examEditorQuery(params.examId)),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
