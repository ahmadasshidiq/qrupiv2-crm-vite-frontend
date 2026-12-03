import { useMemo } from "react";
import type { BackendModuleConfig } from "@/components/backend-module-page";
import { hasPermission } from "@/lib/auth/session";
import { RefreshCw, UserRoundPlus } from "@/lib/icons";
import { INVOICES_PAGE_CONFIG } from "./page.config";

export const RENEWAL_ACTION_HREF = "#renewal";
export const ADDON_ACTION_HREF = "#addon";

/** Toolbar actions depend on the logged-in user's permissions. */
export function useInvoicesPageConfig(): BackendModuleConfig {
  const canRenew = hasPermission("invoices", "renew");
  const canAddOn = hasPermission("invoices", "add-on");
  return useMemo(
    () => ({
      ...INVOICES_PAGE_CONFIG,
      toolbarActions: [
        ...(canRenew ? [{ label: "Perpanjang Langganan", href: RENEWAL_ACTION_HREF, icon: RefreshCw }] : []),
        ...(canAddOn ? [{ label: "Tambah Kuota Siswa", href: ADDON_ACTION_HREF, icon: UserRoundPlus }] : []),
      ],
    }),
    [canAddOn, canRenew],
  );
}
