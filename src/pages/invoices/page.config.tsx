import type { BackendModuleConfig } from "@/components/backend-module-page";
import { BillingStatusBadge } from "@/components/billing-status-badge";
import { INVOICE_TYPE_LABELS, formatBillingDate } from "@/lib/helper/billing";
import { formatRupiah } from "@/lib/helper/currency";

export const INVOICES_PAGE_CONFIG: BackendModuleConfig = {
  endpoint: "/invoices",
  model: "invoice",
  title: "Tagihan",
  description: "Tagihan langganan, perpanjangan, dan penambahan kuota siswa.",
  emptyMessage: "Belum ada tagihan",
  actions: { view: true, create: true, edit: false, archive: false, delete: false, filter: true },
  allowToolbarActionsWithoutCreate: true,
  filterFields: [
    {
      key: "inv.status",
      label: "Status",
      type: "select",
      options: [
        { label: "Belum dibayar", value: "unpaid" },
        { label: "Lunas", value: "paid" },
        { label: "Kedaluwarsa", value: "expired" },
        { label: "Dibatalkan", value: "cancelled" },
      ],
    },
    {
      key: "inv.type",
      label: "Jenis",
      type: "select",
      options: Object.entries(INVOICE_TYPE_LABELS).map(([value, label]) => ({ label, value })),
    },
  ],
  fields: [
    { key: "number", title: "No. tagihan" },
    { key: "institution_name", title: "Institusi" },
    { key: "type", title: "Jenis", formatter: (value) => INVOICE_TYPE_LABELS[String(value)] ?? "-" },
    { key: "plan_name", title: "Paket" },
    { key: "student_count", title: "Siswa" },
    { key: "amount", title: "Total", formatter: formatRupiah },
    { key: "due_at", title: "Jatuh tempo", formatter: formatBillingDate },
    { key: "status", title: "Status", formatter: (value) => <BillingStatusBadge status={value} /> },
  ],
  // Only Qrupi staff (invoices:create) see the create form: bill a school directly.
  editableFields: [
    {
      key: "institution_id",
      label: "Institusi",
      type: "resource",
      resourceEndpoint: "/institutions",
      resourcePlaceholder: "Pilih institusi",
      required: true,
    },
    {
      key: "type",
      label: "Jenis tagihan",
      type: "text",
      options: Object.entries(INVOICE_TYPE_LABELS).map(([value, label]) => ({ label, value })),
      required: true,
    },
    {
      key: "plan_id",
      label: "Paket langganan",
      type: "resource",
      resourceEndpoint: "/subscription-plans",
      resourceFilters: { is_active: true },
      resourcePlaceholder: "Pilih paket",
      required: true,
    },
    {
      key: "student_count",
      label: "Jumlah siswa",
      type: "number",
      required: true,
      helperText: "Untuk perpanjangan, jumlah mengikuti kuota langganan saat ini.",
    },
    { key: "notes", label: "Catatan", type: "textarea", fullWidth: true },
  ],
  createPayload: (values) => ({
    institution_id: values.institution_id,
    plan_id: values.plan_id,
    type: values.type,
    student_count: Number(values.student_count),
    notes: values.notes,
  }),
};
