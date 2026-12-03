import { BillingStatusBadge } from "@/components/billing-status-badge";
import type { InvoicePaymentDto } from "@/lib/dto/billing";
import { PAYMENT_METHOD_LABELS, formatBillingDate } from "@/lib/helper/billing";
import { formatRupiah } from "@/lib/helper/currency";
import { ExternalLink } from "@/lib/icons";

export function PaymentHistory({ payments }: { payments: InvoicePaymentDto[] }) {
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
      <h3 className="mb-3 font-semibold">Riwayat pembayaran</h3>
      {payments.length === 0 ? (
        <p className="text-sm text-zinc-500">Belum ada percobaan pembayaran.</p>
      ) : (
        <ul className="divide-y divide-zinc-100 dark:divide-white/10">
          {payments.map((payment) => (
            <li key={payment.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
              <div className="grid">
                <span className="font-medium">
                  {PAYMENT_METHOD_LABELS[payment.method] ?? payment.method}
                  {payment.channel === "manual" ? " (manual)" : ""}
                </span>
                <span className="text-xs text-zinc-500">
                  {formatBillingDate(payment.paid_at ?? payment.created_at)}
                  {payment.notes ? ` · ${payment.notes}` : ""}
                </span>
              </div>
              <div className="flex items-center gap-3">
                {payment.proof_url ? (
                  <a href={payment.proof_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600">
                    Bukti <ExternalLink className="size-3" />
                  </a>
                ) : null}
                <span>{formatRupiah(payment.amount)}</span>
                <BillingStatusBadge status={payment.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
