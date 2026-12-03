import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { InvoicePaymentDto, PaymentMethod, PaymentMethodsDto } from "@/lib/dto/billing";
import { PAYMENT_METHOD_LABELS } from "@/lib/helper/billing";
import { getApiErrorMessage } from "@/lib/helper/error";
import { CreditCard, Loader2 } from "@/lib/icons";
import { cn } from "@/lib/utils";
import { fetchPaymentMethods, payInvoice } from "../actions";
import { PaymentInstructions } from "./payment-instructions";

const METHODS: PaymentMethod[] = ["qris", "va", "direct_debit"];

export function PaymentPanel({
  invoiceId,
  pendingPayment,
  checking,
  onPaymentCreated,
  onCheck,
}: {
  invoiceId: string;
  pendingPayment?: InvoicePaymentDto;
  checking: boolean;
  onPaymentCreated: (payment: InvoicePaymentDto) => void;
  onCheck: () => void;
}) {
  const [methods, setMethods] = useState<PaymentMethodsDto | null>(null);
  const [method, setMethod] = useState<PaymentMethod>("qris");
  const [bankCode, setBankCode] = useState("");
  const [productCode, setProductCode] = useState("");
  const [paying, setPaying] = useState(false);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    fetchPaymentMethods()
      .then(setMethods)
      .catch((error) => toast.error(getApiErrorMessage(error, "Metode pembayaran gagal dimuat.")));
  }, []);

  const bankName = methods?.va_banks.find((bank) => bank.bank_code === (pendingPayment?.bank_code || bankCode))?.name;
  const canSubmit =
    !paying && (method === "qris" || (method === "va" && bankCode) || (method === "direct_debit" && productCode));

  async function pay() {
    setPaying(true);
    try {
      const payment = await payInvoice(invoiceId, {
        method,
        bank_code: method === "va" ? bankCode : undefined,
        product_code: method === "direct_debit" ? productCode : undefined,
      });
      setChanging(false);
      onPaymentCreated(payment);
      if (payment.method === "direct_debit" && payment.redirect_url) window.open(payment.redirect_url, "_blank", "noopener");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Pembayaran gagal dibuat."));
    } finally {
      setPaying(false);
    }
  }

  return (
    <section className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-zinc-950">
      <h3 className="flex items-center gap-2 font-semibold">
        <CreditCard className="size-5" /> Pembayaran
      </h3>

      {pendingPayment && !changing ? (
        <>
          <PaymentInstructions payment={pendingPayment} bankName={bankName} checking={checking} onCheck={onCheck} />
          <Button variant="ghost" onClick={() => setChanging(true)}>Ganti metode pembayaran</Button>
        </>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            {METHODS.map((item) => (
              <Button
                key={item}
                variant="outline"
                className={cn("h-auto py-3 text-xs sm:text-sm", method === item && "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300")}
                onClick={() => setMethod(item)}
              >
                {PAYMENT_METHOD_LABELS[item]}
              </Button>
            ))}
          </div>
          {method === "va" ? (
            <div className="grid gap-1.5">
              <Label>Bank</Label>
              <Select value={bankCode} onValueChange={(value) => setBankCode(value ?? "")}>
                <SelectTrigger className="!h-10 w-full">
                  <SelectValue>{bankName ?? "Pilih bank"}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {methods?.va_banks.map((bank) => (
                    <SelectItem key={bank.bank_code} value={bank.bank_code}>{bank.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
          {method === "direct_debit" ? (
            <div className="grid gap-1.5">
              <Label>E-wallet / Direct debit</Label>
              <Select value={productCode} onValueChange={(value) => setProductCode(value ?? "")}>
                <SelectTrigger className="!h-10 w-full">
                  <SelectValue>
                    {methods?.direct_debit_products.find((product) => product.product_code === productCode)?.name ?? "Pilih layanan"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {methods?.direct_debit_products.map((product) => (
                    <SelectItem key={product.product_code} value={product.product_code}>{product.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}
          <Button className="bg-blue-600 text-white hover:bg-blue-700" disabled={!canSubmit} onClick={() => void pay()}>
            {paying ? <Loader2 className="size-4 animate-spin" /> : null} Bayar Sekarang
          </Button>
          {pendingPayment ? <Button variant="ghost" onClick={() => setChanging(false)}>Kembali ke instruksi sebelumnya</Button> : null}
        </>
      )}
    </section>
  );
}
