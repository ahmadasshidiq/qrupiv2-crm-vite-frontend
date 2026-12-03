import { fetchPaginated, type PaginationFilters } from "@/lib/api/paginated";
import type { InvoicePaymentRow } from "./types";

export const fetchInvoicePayments = (
  page: number,
  limit: number,
  filters?: PaginationFilters,
) => fetchPaginated<InvoicePaymentRow>("/invoice-payments", page, limit, filters);
