import { n as queryOptions } from "../_libs/tanstack__react-query.mjs";
import { a as getSystemSettings, i as getAdminDashboard, o as listAllExams } from "./admin.functions-CCuwaSzE.mjs";
import { c as getExamResults, f as getStudentsPerformance, l as getLiveProgress, p as getTeacherDashboard, s as getExamEditor, u as getReview } from "./teacher.functions-BitVZgCN.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher-queries-DqLyjhgP.js
var teacherDashboardQuery = queryOptions({
	queryKey: ["teacher", "dashboard"],
	queryFn: () => getTeacherDashboard()
});
var examEditorQuery = (id) => queryOptions({
	queryKey: [
		"teacher",
		"exam",
		id
	],
	queryFn: () => getExamEditor({ data: { id } })
});
var liveQuery = (id) => queryOptions({
	queryKey: [
		"teacher",
		"live",
		id
	],
	queryFn: () => getLiveProgress({ data: { id } }),
	refetchInterval: 5e3,
	staleTime: 0
});
var examResultsQuery = (id) => queryOptions({
	queryKey: [
		"teacher",
		"results",
		id
	],
	queryFn: () => getExamResults({ data: { id } })
});
var reviewQuery = (id) => queryOptions({
	queryKey: [
		"teacher",
		"review",
		id
	],
	queryFn: () => getReview({ data: { id } })
});
var studentsQuery = queryOptions({
	queryKey: ["teacher", "students"],
	queryFn: () => getStudentsPerformance()
});
var adminDashboardQuery = queryOptions({
	queryKey: ["admin", "dashboard"],
	queryFn: () => getAdminDashboard()
});
var adminExamsQuery = queryOptions({
	queryKey: ["admin", "exams"],
	queryFn: () => listAllExams()
});
var settingsQuery = queryOptions({
	queryKey: ["admin", "settings"],
	queryFn: () => getSystemSettings()
});
//#endregion
export { liveQuery as a, studentsQuery as c, examResultsQuery as i, teacherDashboardQuery as l, adminExamsQuery as n, reviewQuery as o, examEditorQuery as r, settingsQuery as s, adminDashboardQuery as t };
