import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
import { n as examIntroQuery } from "./queries-C338C8g7.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/exams._examId-CaL0XOYR.js
var $$splitComponentImporter = () => import("./exams._examId-DfrKM2Qh.mjs");
var Route = createFileRoute("/_authenticated/exams/$examId")({
	head: () => ({ meta: [{ title: "Exam instructions – DRISHTI" }, {
		name: "description",
		content: "Read or listen to the instructions before you start."
	}] }),
	beforeLoad: ({ context }) => guard(context.queryClient, ["student"]),
	loader: ({ context, params }) => context.queryClient.ensureQueryData(examIntroQuery(params.examId)),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
