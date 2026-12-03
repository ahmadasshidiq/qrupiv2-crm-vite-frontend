import { Link } from "react-router-dom";
import type { BackendModuleConfig } from "@/components/backend-module-page";
import { BillingStatusBadge } from "@/components/billing-status-badge";
import { buttonVariants } from "@/components/ui/button";
import { Eye } from "@/lib/icons";
import { PAYMENT_METHOD_LABELS, formatBillingDate } from "@/lib/helper/billing";
import { formatRupiah } from "@/lib/helper/currency";

export const INVOICE_PAYMENTS_PAGE_CONFIG: BackendModuleConfig = {
  endpoint: "/invoice-payments",
  model: "invoice_payment",
  title: "Riwayat Pembayaran",
  description: "Semua pembayaran tagihan, baik lewat payment gateway maupun transfer manual.",
  emptyMessage: "Belum ada pembayaran",
  actions: { view: false, create: false, edit: false, archive: false, delete: false, filter: true },
  filterFields: [
    {
      key: "p.status",
      label: "Status",
      type: "select",
      options: [
        { label: "Berhasil", value: "PAID" },
        { label: "Menunggu", value: "PENDING" },
        { label: "Kedaluwarsa", value: "EXPIRED" },
        { label: "Gagal", value: "FAILED" },
      ],
    },
    {
      key: "p.channel",
      label: "Kanal",
      type: "select",
      options: [
        { label: "Payment gateway", value: "gateway" },
        { label: "Transfer manual", value: "manual" },
      ],
    },
  ],
  fields: [
    { key: "invoice_number", title: "No. tagihan" },
    { key: "institution_name", title: "Institusi" },
    {
      key: "method",
      title: "Metode",
      formatter: (value, row) =>
        `${PAYMENT_METHOD_LABELS[String(value)] ?? String(value || "-")}${row.channel === "manual" ? " (manual)" : ""}`,
    },
    { key: "amount", title: "Nominal", formatter: formatRupiah },
    { key: "status", title: "Status", formatter: (value) => <BillingStatusBadge status={value} /> },
    { key: "paid_at", title: "Dibayar", formatter: formatBillingDate },
    { key: "created_at", title: "Dibuat", formatter: formatBillingDate },
  ],
  renderRowActions: (record) => (
    <Link
      to={`/invoices/${String(record.invoice_id)}/view`}
      className={buttonVariants({ variant: "ghost", size: "sm" })}
      aria-label="Lihat tagihan"
    >
      <Eye className="size-4" />
    </Link>
  ),
};
