import { DefaultModulePage } from "@/components/backend-module-page";
import { fetchInvoicePayments } from "./actions";
import { INVOICE_PAYMENTS_PAGE_CONFIG } from "./page.config";

export default function InvoicePaymentsPage() {
  return <DefaultModulePage config={INVOICE_PAYMENTS_PAGE_CONFIG} fetchPage={fetchInvoicePayments} />;
}
