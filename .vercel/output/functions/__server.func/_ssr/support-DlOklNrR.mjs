import { i as listMyFeedback } from "./account.functions-iDpmlszU.mjs";
import { n as queryOptions } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/support-DlOklNrR.js
var myFeedbackQuery = queryOptions({
	queryKey: ["feedback", "mine"],
	queryFn: () => listMyFeedback()
});
//#endregion
export { myFeedbackQuery as t };
