import { Badge } from "@/components/ui/badge";
import {
  BILLING_STATUS_LABELS,
  billingStatusTone,
  type BillingTone,
} from "@/lib/helper/billing";

const TONE_STYLES: Record<BillingTone, string> = {
  success:
    "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900",
  warning:
    "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-900",
  danger:
    "bg-red-50 text-red-700 ring-red-200 dark:bg-red-950/50 dark:text-red-300 dark:ring-red-900",
  neutral:
    "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-900/60 dark:text-slate-300 dark:ring-slate-800",
};

export function BillingStatusBadge({ status }: { status: unknown }) {
  const value = String(status ?? "");
  return (
    <Badge className={`px-3 py-1 text-xs ${TONE_STYLES[billingStatusTone(value)]}`}>
      {BILLING_STATUS_LABELS[value] ?? (value || "-")}
    </Badge>
  );
}
