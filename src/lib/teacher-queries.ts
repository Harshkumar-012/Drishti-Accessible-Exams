import { queryOptions } from "@tanstack/react-query";
import { getAdminDashboard, getSystemSettings, listAllExams } from "./admin.functions";
import { getExamEditor, getExamResults, getLiveProgress, getReview, getStudentsPerformance, getTeacherDashboard } from "./teacher.functions";

export const teacherDashboardQuery = queryOptions({ queryKey: ["teacher", "dashboard"], queryFn: () => getTeacherDashboard() });
export const examEditorQuery = (id: string) => queryOptions({ queryKey: ["teacher", "exam", id], queryFn: () => getExamEditor({ data: { id } }) });
export const liveQuery = (id: string) => queryOptions({ queryKey: ["teacher", "live", id], queryFn: () => getLiveProgress({ data: { id } }), refetchInterval: 5000, staleTime: 0 });
export const examResultsQuery = (id: string) => queryOptions({ queryKey: ["teacher", "results", id], queryFn: () => getExamResults({ data: { id } }) });
export const reviewQuery = (id: string) => queryOptions({ queryKey: ["teacher", "review", id], queryFn: () => getReview({ data: { id } }) });
export const studentsQuery = queryOptions({ queryKey: ["teacher", "students"], queryFn: () => getStudentsPerformance() });
export const adminDashboardQuery = queryOptions({ queryKey: ["admin", "dashboard"], queryFn: () => getAdminDashboard() });
export const adminExamsQuery = queryOptions({ queryKey: ["admin", "exams"], queryFn: () => listAllExams() });
export const settingsQuery = queryOptions({ queryKey: ["admin", "settings"], queryFn: () => getSystemSettings() });
