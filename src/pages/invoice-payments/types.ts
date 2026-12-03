import type { ApiRecordDto } from "@/lib/dto/api";
import type { InvoicePaymentDto } from "@/lib/dto/billing";

export type InvoicePaymentRow = ApiRecordDto &
  InvoicePaymentDto & { invoice_number: string; invoice_type: string; institution_name: string };
