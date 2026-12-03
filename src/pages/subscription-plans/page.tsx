import { DefaultModulePage } from "@/components/backend-module-page";
import { fetchSubscriptionPlans } from "./actions";
import { SUBSCRIPTION_PLANS_PAGE_CONFIG } from "./page.config";

export default function SubscriptionPlansPage() {
  return (
    <DefaultModulePage
      config={SUBSCRIPTION_PLANS_PAGE_CONFIG}
      fetchPage={fetchSubscriptionPlans}
    />
  );
}
