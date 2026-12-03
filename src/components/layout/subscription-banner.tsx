import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/button";
import { hasPermission } from "@/lib/auth/session";
import type { SubscriptionStateDto } from "@/lib/dto/billing";
import { formatBillingDate } from "@/lib/helper/billing";
import { AlertTriangle, Clock } from "@/lib/icons";
import { cn } from "@/lib/utils";

const RENEWAL_WARNING_DAYS = 14;

function bannerMessage(state: SubscriptionStateDto) {
  const endAt = formatBillingDate(state.subscription?.end_at);
  if (state.restricted) return state.reason ?? "Langganan tidak aktif. Fitur tambah dan ubah data dibatasi.";
  if (state.in_grace)
    return `Langganan berakhir pada ${endAt}. Segera lakukan pembayaran sebelum masa tenggang habis agar fitur tidak dibatasi.`;
  return `Langganan akan berakhir dalam ${state.days_left} hari (${endAt}). Tagihan perpanjangan sudah tersedia.`;
}

export function SubscriptionBanner({ state }: { state: SubscriptionStateDto | null }) {
  if (!state?.managed) return null;
  const warn = state.restricted || state.in_grace || state.days_left <= RENEWAL_WARNING_DAYS;
  if (!warn) return null;
  const critical = state.restricted || state.in_grace;
  const Icon = critical ? AlertTriangle : Clock;

  return (
    <div
      role="alert"
      className={cn(
        "mx-5 mt-4 flex flex-col gap-3 rounded-xl border p-4 text-sm sm:mx-8 sm:flex-row sm:items-center sm:justify-between lg:mx-10",
        critical
          ? "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200"
          : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200",
      )}
    >
      <div className="flex items-start gap-2">
        <Icon className="mt-0.5 size-4 shrink-0" />
        <span>{bannerMessage(state)}</span>
      </div>
      {hasPermission("invoices", "get-all") ? (
        <Link to="/invoices?inv.status=unpaid" className={buttonVariants({ size: "sm", className: "shrink-0 bg-blue-600 text-white hover:bg-blue-700" })}>
          Lihat tagihan
        </Link>
      ) : null}
    </div>
  );
}
