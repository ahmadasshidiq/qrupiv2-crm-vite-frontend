import type { BackendModuleConfig } from "@/components/backend-module-page";
import { BillingStatusBadge } from "@/components/billing-status-badge";
import { formatBillingDate } from "@/lib/helper/billing";
import { formatRupiah } from "@/lib/helper/currency";

export const SUBSCRIPTIONS_PAGE_CONFIG: BackendModuleConfig = {
  endpoint: "/subscriptions",
  model: "subscription",
  title: "Langganan",
  description: "Riwayat periode langganan dan kuota siswa institusi.",
  emptyMessage: "Belum ada langganan",
  actions: { view: true, create: false, edit: false, archive: false, delete: false, filter: true },
  filterFields: [
    {
      key: "s.status",
      label: "Status",
      type: "select",
      options: [
        { label: "Aktif", value: "active" },
        { label: "Menunggu pembayaran", value: "pending" },
        { label: "Kedaluwarsa", value: "expired" },
      ],
    },
  ],
  fields: [
    { key: "institution_name", title: "Institusi" },
    { key: "plan_name", title: "Paket" },
    { key: "student_quota", title: "Kuota siswa" },
    { key: "price_per_student", title: "Harga / siswa", formatter: formatRupiah },
    { key: "start_at", title: "Mulai", formatter: formatBillingDate },
    { key: "end_at", title: "Berakhir", formatter: formatBillingDate },
    { key: "status", title: "Status", formatter: (value) => <BillingStatusBadge status={value} /> },
  ],
};
