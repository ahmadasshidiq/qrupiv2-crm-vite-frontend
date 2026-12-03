import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchSubscriptionState } from "@/lib/api/billing";
import type { InvoiceDto, SubscriptionStateDto } from "@/lib/dto/billing";
import { formatRupiah } from "@/lib/helper/currency";
import { getApiErrorMessage } from "@/lib/helper/error";
import { Loader2, RefreshCw } from "@/lib/icons";
import { createRenewalInvoice, fetchActivePlans } from "../actions";

type Plan = Awaited<ReturnType<typeof fetchActivePlans>>[number];

const CURRENT = "current";

export function RenewalDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (invoice: InvoiceDto) => void;
}) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [state, setState] = useState<SubscriptionStateDto | null>(null);
  const [planId, setPlanId] = useState(CURRENT);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    Promise.all([fetchActivePlans(), fetchSubscriptionState()])
      .then(([planList, subscriptionState]) => {
        setPlans(planList);
        setState(subscriptionState);
      })
      .catch((error) => toast.error(getApiErrorMessage(error, "Data paket gagal dimuat.")));
  }, [open]);

  const quota = state?.subscription?.student_quota ?? 0;
  const selectedPlan =
    planId === CURRENT ? plans.find((plan) => plan.id === state?.subscription?.plan_id) : plans.find((plan) => plan.id === planId);
  const selectedLabel =
    planId === CURRENT ? `Paket saat ini (${state?.subscription?.plan_name ?? "-"})` : (selectedPlan?.name ?? "Pilih paket");

  async function submit() {
    setSaving(true);
    try {
      const invoice = await createRenewalInvoice(planId === CURRENT ? undefined : planId);
      toast.success("Tagihan perpanjangan siap dibayar.");
      onCreated(invoice);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Tagihan perpanjangan gagal dibuat."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-5 rounded-2xl p-5">
        <DialogHeader className="gap-1">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <RefreshCw className="size-5" /> Perpanjang Langganan
          </DialogTitle>
          <DialogDescription>
            Periode baru dimulai setelah periode berjalan berakhir. Jumlah siswa mengikuti kuota saat ini, termasuk tambahan
            kuota.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-1.5">
          <Label>Paket</Label>
          <Select value={planId} onValueChange={(value) => value && setPlanId(value)}>
            <SelectTrigger className="!h-10 w-full">
              <SelectValue>{selectedLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={CURRENT}>Paket saat ini ({state?.subscription?.plan_name ?? "-"})</SelectItem>
              {plans.map((plan) => (
                <SelectItem key={plan.id} value={plan.id}>
                  {plan.name} · {plan.duration_months} bulan · {formatRupiah(plan.price_per_student)}/siswa
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="rounded-xl bg-zinc-50 p-4 text-sm dark:bg-white/5">
          <div className="flex justify-between"><span className="text-zinc-500">Kuota siswa</span><span>{quota}</span></div>
          <div className="mt-2 flex justify-between font-semibold">
            <span>Estimasi total</span>
            <span>{selectedPlan ? formatRupiah(selectedPlan.price_per_student * quota) : "-"}</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button className="bg-blue-600 text-white hover:bg-blue-700" disabled={saving || !state?.subscription} onClick={() => void submit()}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : null} Buat Tagihan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
