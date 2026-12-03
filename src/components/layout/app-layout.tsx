import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/pages/dashboard/components/app-sidebar";
import { useSubscriptionState } from "@/hooks/use-subscription-state";
import { AppHeader } from "./app-header";
import { SubscriptionBanner } from "./subscription-banner";
import { formatLongDate } from "@/lib/helper/date";
import { getAuthUser, getRoleName } from "@/lib/auth/session";

export function AppLayout() {
  const user = getAuthUser();
  const institution = user?.institution;
  const subscriptionState = useSubscriptionState(institution?.id);
  const header = {
    title: institution?.name ?? "Qrupi CRM",
    institutionLogoUrl:
      institution?.file_url ?? institution?.avatar_url ?? undefined,
  };

  useEffect(() => {
    const isSuperAdmin = getRoleName(user) === "super_admin";
    document.title = isSuperAdmin
      ? "Qrupi - CRM"
      : `${institution?.name ?? "Qrupi"} - Qrupi - Portal Pelanggan`;
  }, [institution?.name, user]);

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-white dark:bg-slate-900">
        <AppHeader
          {...header}
          eyebrow={formatLongDate(new Date())}
          userName={user?.name ?? "Pengguna Qrupi"}
          avatarUrl={user?.avatar_url ?? undefined}
        />
        <SubscriptionBanner state={subscriptionState} />
        <Outlet />
      </SidebarInset>
    </SidebarProvider>
  );
}
