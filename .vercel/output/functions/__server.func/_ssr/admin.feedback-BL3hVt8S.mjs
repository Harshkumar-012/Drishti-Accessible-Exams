import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.feedback-BL3hVt8S.js
var $$splitComponentImporter = () => import("./admin.feedback-KI8UleQx.mjs");
var Route = createFileRoute("/_authenticated/admin/feedback")({
	head: () => ({ meta: [{ title: "Complaints and feedback – DRISHTI" }, {
		name: "description",
		content: "Read and answer complaints, feedback and accommodation requests."
	}] }),
	validateSearch: (s) => {
		const status = s["status"];
		return typeof status === "string" && status ? { status } : {};
	},
	beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
