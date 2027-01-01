import { createFileRoute, redirect } from "@tanstack/react-router";
import { Hourglass, LogOut, ShieldAlert } from "lucide-react";
import { useSignOut } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui-bits";
import { usePageSummary } from "@/components/voice-provider";
import { meQuery, useMe } from "@/hooks/use-me";

export const Route = createFileRoute("/_authenticated/account-status")({
  head: () => ({ meta: [{ title: "Account status – स्वरlekh" }, { name: "description", content: "The status of your स्वरlekh account." }] }),
  beforeLoad: async ({ context }) => {
    const me = await context.queryClient.fetchQuery(meQuery);
    if (!me.suspended && me.role !== "pending") throw redirect({ to: "/dashboard" });
  },
  component: AccountStatus,
});

function AccountStatus() {
  const me = useMe();
  const signOut = useSignOut();
  const text = me.suspended
    ? "Your account is suspended. Please contact your school administrator."
    : "Your teacher account is waiting for approval. An administrator reviews new teacher accounts. You will be able to create exams as soon as it is approved. Sign in again later to check.";
  usePageSummary(text);
  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={me.suspended ? "Account suspended" : "Waiting for approval"} />
      <div className="rounded-3xl border border-border bg-card p-6 shadow-soft">
        {me.suspended ? <ShieldAlert aria-hidden="true" className="size-12 text-destructive" /> : <Hourglass aria-hidden="true" className="size-12 text-primary" />}
        <p className="mt-4 text-lg">{text}</p>
        <Button type="button" variant="outline" className="mt-6" onClick={() => void signOut()}>
          <LogOut aria-hidden="true" /> Sign out
        </Button>
      </div>
    </div>
  );
}
