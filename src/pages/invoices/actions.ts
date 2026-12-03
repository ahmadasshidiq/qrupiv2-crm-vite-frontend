import { apiRequest } from "@/lib/api/client";
import { fetchPaginated, type PaginationFilters } from "@/lib/api/paginated";
import type {
  InvoiceDetailDto,
  InvoiceDto,
  InvoicePaymentDto,
  PayInvoiceDto,
  PaymentMethodsDto,
} from "@/lib/dto/billing";
import type { InvoiceRow } from "./types";

type DataResponse<T> = { data: T };

export const fetchInvoices = (page: number, limit: number, filters?: PaginationFilters) =>
  fetchPaginated<InvoiceRow>("/invoices", page, limit, filters);

export async function fetchInvoiceDetail(id: string) {
  const response = await apiRequest<DataResponse<InvoiceDetailDto>>(`/invoices/${id}`);
  return response.data;
}

export async function fetchPaymentMethods() {
  const response = await apiRequest<DataResponse<PaymentMethodsDto>>("/invoices/payment-methods");
  return response.data;
}

export async function payInvoice(id: string, body: PayInvoiceDto) {
  const response = await apiRequest<DataResponse<InvoicePaymentDto>>(`/invoices/${id}/pay`, {
    method: "POST",
    body,
  });
  return response.data;
}

export async function createRenewalInvoice(planId?: string) {
  const response = await apiRequest<DataResponse<InvoiceDto>>("/invoices/renewal", {
    method: "POST",
    body: planId ? { plan_id: planId } : {},
  });
  return response.data;
}

export async function createAddOnInvoice(studentCount: number, notes?: string) {
  const response = await apiRequest<DataResponse<InvoiceDto>>("/invoices/add-on", {
    method: "POST",
    body: { student_count: studentCount, notes },
  });
  return response.data;
}

export async function recordManualPayment(id: string, form: FormData) {
  const response = await apiRequest<DataResponse<InvoicePaymentDto>>(`/invoices/${id}/manual-payments`, {
    method: "POST",
    body: form,
  });
  return response.data;
}

export async function cancelInvoice(id: string) {
  await apiRequest(`/invoices/${id}/cancel`, { method: "POST" });
}

export async function syncInvoicePayment(paymentId: string) {
  const response = await apiRequest<DataResponse<InvoicePaymentDto>>(`/invoice-payments/${paymentId}/sync`, {
    method: "POST",
  });
  return response.data;
}

export async function fetchActivePlans() {
  const response = await apiRequest<DataResponse<Array<{ id: string; name: string; duration_months: number; price_per_student: number }>>>(
    "/billing/plans",
    { authenticated: false },
  );
  return response.data;
}
