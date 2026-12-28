import { _ as lazyRouteComponent, v as createFileRoute } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as guard } from "./use-me-CGYLwQp1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.users-BhXH_6Zd.js
var $$splitComponentImporter = () => import("./admin.users-BajotzEU.mjs");
var Route = createFileRoute("/_authenticated/admin/users")({
	head: () => ({ meta: [{ title: "User management – DRISHTI" }, {
		name: "description",
		content: "Manage students, teachers and administrators."
	}] }),
	validateSearch: (s) => {
		const role = s["role"];
		const q = s["q"];
		const page = Number(s["page"]);
		return {
			...typeof role === "string" && role ? { role } : {},
			...typeof q === "string" && q ? { q } : {},
			...Number.isInteger(page) && page > 1 ? { page } : {}
		};
	},
	beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
