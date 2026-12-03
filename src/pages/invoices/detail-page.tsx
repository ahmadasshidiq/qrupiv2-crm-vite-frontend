import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { hasPermission } from "@/lib/auth/session";
import type { InvoiceDetailDto, InvoicePaymentDto } from "@/lib/dto/billing";
import { getApiErrorMessage } from "@/lib/helper/error";
import { ArrowLeft, Banknote, CheckCircle2, XCircle } from "@/lib/icons";
import { cancelInvoice, fetchInvoiceDetail, syncInvoicePayment } from "./actions";
import { InvoiceSummary } from "./components/invoice-summary";
import { ManualPaymentDialog } from "./components/manual-payment-dialog";
import { PaymentHistory } from "./components/payment-history";
import { PaymentPanel } from "./components/payment-panel";

const POLL_INTERVAL_MS = 10_000;

function latestPending(payments: InvoicePaymentDto[]) {
  return payments.find(
    (payment) =>
      payment.channel === "gateway" &&
      payment.status === "PENDING" &&
      (!payment.expired_at || new Date(payment.expired_at) > new Date()),
  );
}

export default function InvoiceDetailPage() {
  const { id = "" } = useParams();
  const [detail, setDetail] = useState<InvoiceDetailDto | null>(null);
  const [checking, setChecking] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const canPay = hasPermission("invoices", "pay");
  const canRecord = hasPermission("invoices", "record-payment");
  const canCancel = hasPermission("invoices", "cancel");

  const load = useCallback(async () => {
    try {
      setDetail(await fetchInvoiceDetail(id));
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Tagihan gagal dimuat."));
    }
  }, [id]);

  useEffect(() => {
    const task = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(task);
  }, [load]);

  const pending = detail ? latestPending(detail.payments) : undefined;
  const unpaid = detail?.invoice.status === "unpaid";

  const checkStatus = useCallback(
    async (silent = false) => {
      if (!pending) return;
      setChecking(true);
      try {
        const payment = await syncInvoicePayment(pending.id);
        if (payment.status === "PAID") toast.success("Pembayaran berhasil. Langganan sudah diperbarui.");
        else if (!silent) toast.info("Pembayaran belum diterima.");
        if (payment.status !== "PENDING") await load();
      } catch (error) {
        if (!silent) toast.error(getApiErrorMessage(error, "Status gagal dicek."));
      } finally {
        setChecking(false);
      }
    },
    [load, pending],
  );

  useEffect(() => {
    if (!pending || !unpaid) return;
    const timer = window.setInterval(() => void checkStatus(true), POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [checkStatus, pending, unpaid]);

  async function confirmCancel() {
    try {
      await cancelInvoice(id);
      toast.success("Tagihan dibatalkan.");
      setCancelOpen(false);
      await load();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Tagihan gagal dibatalkan."));
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1100px] px-5 py-6 sm:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/invoices" className={buttonVariants({ variant: "ghost", size: "sm" })}>
          <ArrowLeft className="size-4" /> Kembali ke tagihan
        </Link>
        {detail && unpaid ? (
          <div className="flex flex-wrap gap-2">
            {canRecord ? (
              <Button variant="outline" onClick={() => setManualOpen(true)}>
                <Banknote className="size-4" /> Catat Transfer Manual
              </Button>
            ) : null}
            {canCancel ? (
              <Button variant="outline" className="text-red-600" onClick={() => setCancelOpen(true)}>
                <XCircle className="size-4" /> Batalkan
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {!detail ? (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="grid gap-4">
            <InvoiceSummary detail={detail} />
            <PaymentHistory payments={detail.payments} />
          </div>
          {unpaid && canPay ? (
            <PaymentPanel
              invoiceId={id}
              pendingPayment={pending}
              checking={checking}
              onPaymentCreated={() => void load()}
              onCheck={() => void checkStatus()}
            />
          ) : detail.invoice.status === "paid" ? (
            <section className="grid justify-items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center dark:border-emerald-900 dark:bg-emerald-950/40">
              <CheckCircle2 className="size-10 text-emerald-600" />
              <p className="font-semibold text-emerald-700 dark:text-emerald-300">Tagihan sudah lunas</p>
              <p className="text-sm text-emerald-700/80 dark:text-emerald-300/80">Terima kasih, langganan sudah diperbarui.</p>
            </section>
          ) : null}
        </div>
      )}

      {detail ? (
        <ManualPaymentDialog
          key={detail.invoice.id}
          open={manualOpen}
          invoiceId={id}
          amount={detail.invoice.amount}
          onOpenChange={setManualOpen}
          onRecorded={() => {
            setManualOpen(false);
            void load();
          }}
        />
      ) : null}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-2xl p-5">
          <DialogHeader>
            <DialogTitle>Batalkan tagihan?</DialogTitle>
            <DialogDescription>Tagihan yang dibatalkan tidak bisa dibayar lagi.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>Tidak</Button>
            <Button className="bg-red-600 text-white hover:bg-red-700" onClick={() => void confirmCancel()}>Ya, batalkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
