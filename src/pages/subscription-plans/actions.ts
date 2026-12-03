import { fetchPaginated, type PaginationFilters } from "@/lib/api/paginated";
import type { SubscriptionPlanRow } from "./types";

export const fetchSubscriptionPlans = (
  page: number,
  limit: number,
  filters?: PaginationFilters,
) => fetchPaginated<SubscriptionPlanRow>("/subscription-plans", page, limit, filters);
