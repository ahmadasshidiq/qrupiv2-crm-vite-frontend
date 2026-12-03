import type { BackendModuleConfig } from "@/components/backend-module-page";
import { BillingStatusBadge } from "@/components/billing-status-badge";
import { formatRupiah } from "@/lib/helper/currency";

const DURATION_OPTIONS = [
  { label: "6 bulan", value: "6" },
  { label: "12 bulan", value: "12" },
  { label: "24 bulan", value: "24" },
];

function toPlanPayload(values: Record<string, unknown>) {
  return {
    ...values,
    duration_months: Number(values.duration_months),
    price_per_student: Number(values.price_per_student),
    min_students: Number(values.min_students || 1),
    is_active: values.is_active === true || values.is_active === "true",
  };
}

export const SUBSCRIPTION_PLANS_PAGE_CONFIG: BackendModuleConfig = {
  endpoint: "/subscription-plans",
  model: "subscription_plan",
  title: "Paket Langganan",
  description: "Atur paket berlangganan per siswa (6, 12, dan 24 bulan).",
  emptyMessage: "Belum ada paket langganan",
  actions: { view: true, create: true, edit: true, archive: true, delete: false, filter: false },
  fields: [
    { key: "name", title: "Nama paket" },
    { key: "duration_months", title: "Durasi", formatter: (value) => `${value} bulan` },
    { key: "price_per_student", title: "Harga / siswa", formatter: formatRupiah },
    { key: "min_students", title: "Minimal siswa" },
    {
      key: "is_active",
      title: "Status",
      formatter: (value) => <BillingStatusBadge status={value ? "active" : "cancelled"} />,
    },
    { key: "updated_at", title: "Diperbarui", type: "date" },
  ],
  editableFields: [
    { key: "name", label: "Nama paket", type: "text", required: true },
    { key: "duration_months", label: "Durasi", type: "text", options: DURATION_OPTIONS, required: true },
    {
      key: "price_per_student",
      label: "Harga per siswa (Rp)",
      type: "number",
      required: true,
      helperText: "Harga untuk satu siswa selama seluruh durasi paket.",
    },
    { key: "min_students", label: "Minimal jumlah siswa", type: "number" },
    { key: "is_active", label: "Tampilkan di website", type: "boolean" },
    { key: "description", label: "Deskripsi", type: "textarea", fullWidth: true },
  ],
  createPayload: toPlanPayload,
  updatePayload: toPlanPayload,
};
