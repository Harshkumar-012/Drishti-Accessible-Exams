import { r as getPublicInfo } from "./account.functions-iDpmlszU.mjs";
import { n as queryOptions } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CiFLGyQb.js
var infoQuery = queryOptions({
	queryKey: ["public-info"],
	queryFn: () => getPublicInfo(),
	staleTime: 6e4
});
//#endregion
export { infoQuery as t };
