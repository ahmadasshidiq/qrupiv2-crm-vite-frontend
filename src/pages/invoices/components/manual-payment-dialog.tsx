import { useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getApiErrorMessage } from "@/lib/helper/error";
import { Banknote, Loader2 } from "@/lib/icons";
import { recordManualPayment } from "../actions";

function nowLocalInput() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
}

export function ManualPaymentDialog({
  open,
  invoiceId,
  amount,
  onOpenChange,
  onRecorded,
}: {
  open: boolean;
  invoiceId: string;
  amount: number;
  onOpenChange: (open: boolean) => void;
  onRecorded: () => void;
}) {
  const [paidAmount, setPaidAmount] = useState(String(amount));
  const [paidAt, setPaidAt] = useState(nowLocalInput);
  const [bank, setBank] = useState("");
  const [notes, setNotes] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit() {
    const form = new FormData();
    form.set("amount", paidAmount);
    form.set("paid_at", new Date(paidAt).toISOString());
    form.set("method", "bank_transfer");
    form.set("notes", [bank && `Bank pengirim: ${bank}`, notes].filter(Boolean).join(" · "));
    if (file) form.set("file", file);
    setSaving(true);
    try {
      await recordManualPayment(invoiceId, form);
      toast.success("Pembayaran manual tercatat dan langganan diperbarui.");
      onRecorded();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Pembayaran manual gagal dicatat."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg gap-5 rounded-2xl p-5">
        <DialogHeader className="gap-1">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <Banknote className="size-5" /> Catat Transfer Manual
          </DialogTitle>
          <DialogDescription>
            Gunakan saat sekolah membayar lewat transfer langsung ke rekening Qrupi. Tagihan akan ditandai lunas.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="manual-amount">Nominal diterima (Rp)</Label>
            <Input id="manual-amount" type="number" min={amount} value={paidAmount} onChange={(event) => setPaidAmount(event.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="manual-paid-at">Tanggal transfer</Label>
            <Input id="manual-paid-at" type="datetime-local" value={paidAt} onChange={(event) => setPaidAt(event.target.value)} />
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="manual-bank">Bank / rekening pengirim</Label>
            <Input id="manual-bank" value={bank} onChange={(event) => setBank(event.target.value)} placeholder="cth. BCA a.n. SDN 1 Contoh" />
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="manual-proof">Bukti transfer</Label>
            <Input id="manual-proof" type="file" accept="image/*,application/pdf" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
          </div>
          <div className="grid gap-1.5 sm:col-span-2">
            <Label htmlFor="manual-notes">Catatan</Label>
            <Textarea id="manual-notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button
            className="bg-blue-600 text-white hover:bg-blue-700"
            disabled={saving || Number(paidAmount) < amount || !paidAt}
            onClick={() => void submit()}
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : null} Simpan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
