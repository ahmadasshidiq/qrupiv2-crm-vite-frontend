import { QRCodeCanvas } from "qrcode.react";
import { toast } from "sonner";
import { BillingStatusBadge } from "@/components/billing-status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { InvoicePaymentDto } from "@/lib/dto/billing";
import { PAYMENT_METHOD_LABELS } from "@/lib/helper/billing";
import { formatRupiah } from "@/lib/helper/currency";
import { Copy, ExternalLink, Loader2, RefreshCw } from "@/lib/icons";

function copy(text: string) {
  void navigator.clipboard
    .writeText(text)
    .then(() => toast.success("Disalin."))
    .catch(() => toast.error("Gagal menyalin."));
}

export function PaymentInstructions({
  payment,
  bankName,
  checking,
  onCheck,
}: {
  payment: InvoicePaymentDto;
  bankName?: string;
  checking: boolean;
  onCheck: () => void;
}) {
  const expires = payment.expired_at ? new Date(payment.expired_at).toLocaleString("id-ID") : null;
  return (
    <div className="grid gap-4 rounded-xl border border-dashed border-blue-200 p-4 dark:border-blue-900">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">
          {PAYMENT_METHOD_LABELS[payment.method] ?? payment.method}
          {bankName ? ` · ${bankName}` : ""}
        </span>
        <BillingStatusBadge status={payment.status} />
      </div>

      {payment.method === "va" && payment.va_number ? (
        <div className="grid gap-1">
          <span className="text-xs text-zinc-500">Nomor Virtual Account</span>
          <div className="flex items-center justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-2 dark:bg-white/5">
            <span className="font-mono text-lg font-semibold tracking-wider">{payment.va_number}</span>
            <Button variant="ghost" size="sm" onClick={() => copy(payment.va_number)} aria-label="Salin nomor VA">
              <Copy className="size-4" />
            </Button>
          </div>
        </div>
      ) : null}

      {payment.method === "qris" && (payment.qr_string || payment.qr_url) ? (
        <div className="grid justify-items-center gap-2">
          <div className="rounded-xl bg-white p-3">
            {payment.qr_string ? (
              <QRCodeCanvas value={payment.qr_string} size={220} marginSize={1} />
            ) : (
              <img src={payment.qr_url} alt="QRIS" className="size-[220px]" />
            )}
          </div>
          <span className="text-xs text-zinc-500">Pindai dengan aplikasi bank atau e-wallet yang mendukung QRIS.</span>
        </div>
      ) : null}

      {payment.method === "direct_debit" && payment.redirect_url ? (
        <a
          href={payment.redirect_url}
          target="_blank"
          rel="noreferrer"
          className={buttonVariants({ className: "bg-blue-600 text-white hover:bg-blue-700" })}
        >
          <ExternalLink className="size-4" /> Lanjutkan pembayaran
        </a>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold">{formatRupiah(payment.amount)}</span>
        {expires ? <span className="text-xs text-zinc-500">Bayar sebelum {expires}</span> : null}
      </div>
      <Button variant="outline" onClick={onCheck} disabled={checking}>
        {checking ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />} Cek status pembayaran
      </Button>
    </div>
  );
}
