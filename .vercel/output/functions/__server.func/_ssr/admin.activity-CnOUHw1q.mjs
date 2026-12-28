import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.activity-CnOUHw1q.js
var $$splitComponentImporter = () => import("./admin.activity-LvAmq_VC.mjs");
var Route = createFileRoute("/_authenticated/admin/activity")({
	head: () => ({ meta: [{ title: "Activity log – DRISHTI" }, {
		name: "description",
		content: "Audit log of actions on the platform."
	}] }),
	validateSearch: (s) => {
		const q = s["q"];
		const page = Number(s["page"]);
		return {
			...typeof q === "string" && q ? { q } : {},
			...Number.isInteger(page) && page > 1 ? { page } : {}
		};
	},
	beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
