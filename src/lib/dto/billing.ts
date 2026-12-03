export type InvoiceType = "new" | "renewal" | "addon";
export type InvoiceStatus = "unpaid" | "paid" | "expired" | "cancelled";
export type PaymentStatus = "PENDING" | "PAID" | "EXPIRED" | "FAILED" | "CANCELLED";
export type PaymentMethod = "qris" | "va" | "direct_debit";

export type SubscriptionDto = {
  id: string;
  institution_id: string;
  plan_id: string;
  plan_name: string;
  duration_months: number;
  price_per_student: number;
  student_quota: number;
  start_at: string | null;
  end_at: string | null;
  status: "pending" | "active" | "expired" | "cancelled";
};

export type SubscriptionStateDto = {
  managed: boolean;
  restricted: boolean;
  reason?: string;
  in_grace: boolean;
  days_left: number;
  student_count: number;
  subscription: SubscriptionDto | null;
};

export type InvoiceDto = {
  id: string;
  number: string;
  institution_id: string;
  subscription_id: string | null;
  plan_id: string;
  plan_name: string;
  type: InvoiceType;
  student_count: number;
  duration_months: number;
  price_per_student: number;
  amount: number;
  period_start: string | null;
  period_end: string | null;
  status: InvoiceStatus;
  due_at: string | null;
  paid_at: string | null;
  notes: string;
  created_at: string;
};

export type InvoicePaymentDto = {
  id: string;
  invoice_id: string;
  channel: "gateway" | "manual";
  method: string;
  bank_code: string;
  product_code: string;
  amount: number;
  status: PaymentStatus;
  reference_id: string;
  va_number: string;
  qr_string: string;
  qr_url: string;
  redirect_url: string;
  expired_at: string | null;
  paid_at: string | null;
  proof_url: string;
  notes: string;
  created_at: string;
};

export type InvoiceDetailDto = {
  invoice: InvoiceDto;
  payments: InvoicePaymentDto[];
  institution: { id: string; name: string; code: string };
};

export type PaymentMethodsDto = {
  va_banks: Array<{ bank_code: string; name: string; product_code: string }>;
  direct_debit_products: Array<{ product_code: string; name: string }>;
};

export type PayInvoiceDto = {
  method: PaymentMethod;
  bank_code?: string;
  product_code?: string;
};
