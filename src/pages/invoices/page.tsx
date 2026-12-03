import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { DefaultModulePage } from "@/components/backend-module-page";
import type { InvoiceDto } from "@/lib/dto/billing";
import { fetchInvoices } from "./actions";
import { AddOnDialog } from "./components/add-on-dialog";
import { RenewalDialog } from "./components/renewal-dialog";
import type { InvoiceDialog } from "./types";
import { ADDON_ACTION_HREF, RENEWAL_ACTION_HREF, useInvoicesPageConfig } from "./use-invoices-page-config";

export default function InvoicesPage() {
  const config = useInvoicesPageConfig();
  const navigate = useNavigate();
  const [dialog, setDialog] = useState<InvoiceDialog>(null);

  const openInvoice = (invoice: InvoiceDto) => {
    setDialog(null);
    navigate(`/invoices/${invoice.id}/view`);
  };

  return (
    <>
      <DefaultModulePage
        config={config}
        fetchPage={fetchInvoices}
        onToolbarAction={(action) => {
          if (action.href === RENEWAL_ACTION_HREF) setDialog("renewal");
          else if (action.href === ADDON_ACTION_HREF) setDialog("addon");
          else return false;
          return true;
        }}
      />
      <RenewalDialog open={dialog === "renewal"} onOpenChange={(open) => !open && setDialog(null)} onCreated={openInvoice} />
      <AddOnDialog open={dialog === "addon"} onOpenChange={(open) => !open && setDialog(null)} onCreated={openInvoice} />
    </>
  );
}
