import { queryOptions } from "@tanstack/react-query";
import { getAttemptSession, getExamIntro, getHistory, getResult, getStudentHome } from "./student.functions";

export const studentHomeQuery = queryOptions({ queryKey: ["student", "home"], queryFn: () => getStudentHome() });
export const examIntroQuery = (id: string) => queryOptions({ queryKey: ["student", "exam", id], queryFn: () => getExamIntro({ data: { id } }) });
export const attemptQuery = (id: string) => queryOptions({ queryKey: ["student", "attempt", id], queryFn: () => getAttemptSession({ data: { id } }), staleTime: 0, gcTime: 0 });
export const resultQuery = (id: string) => queryOptions({ queryKey: ["student", "result", id], queryFn: () => getResult({ data: { id } }) });
export const historyQuery = queryOptions({ queryKey: ["student", "history"], queryFn: () => getHistory() });
