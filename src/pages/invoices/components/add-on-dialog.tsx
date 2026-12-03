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
import type { InvoiceDto } from "@/lib/dto/billing";
import { getApiErrorMessage } from "@/lib/helper/error";
import { Loader2, UserRoundPlus } from "@/lib/icons";
import { createAddOnInvoice } from "../actions";

export function AddOnDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (invoice: InvoiceDto) => void;
}) {
  const [count, setCount] = useState("1");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const studentCount = Number(count);

  async function submit() {
    setSaving(true);
    try {
      const invoice = await createAddOnInvoice(studentCount, notes || undefined);
      toast.success("Tagihan tambahan siswa siap dibayar.");
      onCreated(invoice);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Tagihan tambahan gagal dibuat."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-5 rounded-2xl p-5">
        <DialogHeader className="gap-1">
          <DialogTitle className="flex items-center gap-2 text-base font-semibold">
            <UserRoundPlus className="size-5" /> Tambah Kuota Siswa
          </DialogTitle>
          <DialogDescription>
            Biaya dihitung proporsional dari sisa periode langganan berjalan. Kuota baru berlaku setelah tagihan lunas dan ikut
            ditagihkan pada perpanjangan berikutnya.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="grid gap-1.5">
            <Label htmlFor="addon-count">Jumlah siswa tambahan</Label>
            <Input id="addon-count" type="number" min={1} value={count} onChange={(event) => setCount(event.target.value)} />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="addon-notes">Catatan (opsional)</Label>
            <Textarea id="addon-notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button
            className="bg-blue-600 text-white hover:bg-blue-700"
            disabled={saving || !Number.isInteger(studentCount) || studentCount < 1}
            onClick={() => void submit()}
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : null} Buat Tagihan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
