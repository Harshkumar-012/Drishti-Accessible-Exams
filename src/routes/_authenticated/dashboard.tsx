import { createFileRoute } from "@tanstack/react-router";
import { AdminDashboard } from "@/components/dashboards/admin-dashboard";
import { StudentDashboard } from "@/components/dashboards/student-dashboard";
import { TeacherDashboard } from "@/components/dashboards/teacher-dashboard";
import { guard, useMe } from "@/hooks/use-me";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard – स्वरlekh" }, { name: "description", content: "Your स्वरlekh dashboard." }] }),
  beforeLoad: ({ context }) => guard(context.queryClient),
  component: DashboardPage,
});

function DashboardPage() {
  const me = useMe();
  if (me.role === "admin") return <AdminDashboard />;
  if (me.role === "teacher") return <TeacherDashboard />;
  return <StudentDashboard />;
}
