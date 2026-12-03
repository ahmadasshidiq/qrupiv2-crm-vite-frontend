export const INVOICE_TYPE_LABELS: Record<string, string> = {
  new: "Langganan baru",
  renewal: "Perpanjangan",
  addon: "Tambah siswa",
};

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  qris: "QRIS",
  va: "Virtual Account",
  direct_debit: "Direct Debit",
  bank_transfer: "Transfer bank",
};

export const BILLING_STATUS_LABELS: Record<string, string> = {
  unpaid: "Belum dibayar",
  paid: "Lunas",
  expired: "Kedaluwarsa",
  cancelled: "Dibatalkan",
  pending: "Menunggu",
  active: "Aktif",
  PENDING: "Menunggu",
  PAID: "Berhasil",
  EXPIRED: "Kedaluwarsa",
  FAILED: "Gagal",
  CANCELLED: "Dibatalkan",
};

export type BillingTone = "success" | "warning" | "danger" | "neutral";

export function billingStatusTone(status: string): BillingTone {
  switch (status) {
    case "paid":
    case "active":
    case "PAID":
      return "success";
    case "unpaid":
    case "pending":
    case "PENDING":
      return "warning";
    case "FAILED":
      return "danger";
    default:
      return "neutral";
  }
}

export function formatBillingDate(value: unknown) {
  if (!value) return "-";
  const date = new Date(String(value));
  return Number.isNaN(date.getTime())
    ? "-"
    : date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}
