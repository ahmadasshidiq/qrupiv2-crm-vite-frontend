import { apiRequest } from "@/lib/api/client";
import type { SubscriptionStateDto } from "@/lib/dto/billing";

export async function fetchSubscriptionState() {
  const response = await apiRequest<{ data: SubscriptionStateDto }>("/subscriptions/current");
  return response.data;
}
