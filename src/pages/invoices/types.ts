import type { ApiRecordDto } from "@/lib/dto/api";
import type { InvoiceDto } from "@/lib/dto/billing";

export type InvoiceRow = ApiRecordDto & InvoiceDto & { institution_name: string };

export type InvoiceDialog = "renewal" | "addon" | null;
