import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { AppShell } from "@/components/app-shell";
import { LoadingBlock, RouteError } from "@/components/ui-bits";
import { meQuery } from "@/hooks/use-me";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth" });
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  pendingComponent: () => <LoadingBlock label="Opening स्वरlekh" />,
  errorComponent: RouteError,
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
