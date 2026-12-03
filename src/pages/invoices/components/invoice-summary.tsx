import { BillingStatusBadge } from "@/components/billing-status-badge";
import type { InvoiceDetailDto } from "@/lib/dto/billing";
import { INVOICE_TYPE_LABELS, formatBillingDate } from "@/lib/helper/billing";
import { formatRupiah } from "@/lib/helper/currency";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
      <span className="text-zinc-500 dark:text-zinc-400">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

export function InvoiceSummary({ detail }: { detail: InvoiceDetailDto }) {
  const { invoice, institution } = detail;
  return (
    <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs text-zinc-500 uppercase">{INVOICE_TYPE_LABELS[invoice.type]}</p>
          <h2 className="text-lg font-semibold">{invoice.number}</h2>
          <p className="text-sm text-zinc-500">{institution?.name}</p>
        </div>
        <BillingStatusBadge status={invoice.status} />
      </div>
      <div className="mt-4 divide-y divide-zinc-100 dark:divide-white/10">
        <Row label="Paket" value={`${invoice.plan_name} · ${invoice.duration_months} bulan`} />
        <Row label="Jumlah siswa" value={invoice.student_count} />
        <Row label="Harga per siswa" value={formatRupiah(invoice.price_per_student)} />
        {invoice.period_start ? (
          <Row label="Periode" value={`${formatBillingDate(invoice.period_start)} – ${formatBillingDate(invoice.period_end)}`} />
        ) : null}
        <Row label="Jatuh tempo" value={formatBillingDate(invoice.due_at)} />
        {invoice.paid_at ? <Row label="Dibayar" value={formatBillingDate(invoice.paid_at)} /> : null}
        {invoice.notes ? <Row label="Catatan" value={invoice.notes} /> : null}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-blue-50 p-4 dark:bg-blue-950/40">
        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Total tagihan</span>
        <span className="text-xl font-bold text-blue-700 dark:text-blue-300">{formatRupiah(invoice.amount)}</span>
      </div>
      {invoice.type === "addon" ? (
        <p className="mt-3 text-xs text-zinc-500">
          Nominal dihitung proporsional dari sisa periode langganan berjalan.
        </p>
      ) : null}
    </section>
  );
}
