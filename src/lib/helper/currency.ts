const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export function formatRupiah(value: unknown) {
  const amount = Number(value);
  return Number.isFinite(amount) ? rupiahFormatter.format(amount) : "-";
}
