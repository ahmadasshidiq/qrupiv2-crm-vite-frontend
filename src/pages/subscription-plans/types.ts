import type { ApiRecordDto } from "@/lib/dto/api";

export type SubscriptionPlanRow = ApiRecordDto & {
  id: string;
  name: string;
  description: string;
  duration_months: number;
  price_per_student: number;
  min_students: number;
  is_active: boolean;
};
