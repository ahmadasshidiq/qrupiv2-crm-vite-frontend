import { fetchPaginated, type PaginationFilters } from "@/lib/api/paginated";
import type { SubscriptionRow } from "./types";

export const fetchSubscriptions = (
  page: number,
  limit: number,
  filters?: PaginationFilters,
) => fetchPaginated<SubscriptionRow>("/subscriptions", page, limit, filters);
