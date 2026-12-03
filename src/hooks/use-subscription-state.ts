import { useEffect, useState } from "react";
import { fetchSubscriptionState } from "@/lib/api/billing";
import type { SubscriptionStateDto } from "@/lib/dto/billing";

/** Subscription state of the logged-in institution; null for Qrupi staff. */
export function useSubscriptionState(institutionId?: string | null) {
  const [state, setState] = useState<SubscriptionStateDto | null>(null);

  useEffect(() => {
    if (!institutionId) return;
    let active = true;
    fetchSubscriptionState()
      .then((value) => active && setState(value))
      .catch(() => active && setState(null));
    return () => {
      active = false;
    };
  }, [institutionId]);

  return institutionId ? state : null;
}
