import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { i as examResultsQuery } from "./teacher-queries-DqLyjhgP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams._examId.results-kymTTBWc.js
var $$splitComponentImporter = () => import("./teacher.exams._examId.results-CYGKpGFN.mjs");
var Route = createFileRoute("/_authenticated/teacher/exams/$examId/results")({
	head: () => ({ meta: [{ title: "Exam results – DRISHTI" }, {
		name: "description",
		content: "Scores, reviews and reports for this exam."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["teacher", "admin"]),
	loader: ({ context, params }) => context.queryClient.ensureQueryData(examResultsQuery(params.examId)),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
