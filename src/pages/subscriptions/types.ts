import type { ApiRecordDto } from "@/lib/dto/api";
import type { SubscriptionDto } from "@/lib/dto/billing";

export type SubscriptionRow = ApiRecordDto & SubscriptionDto & { institution_name: string };
