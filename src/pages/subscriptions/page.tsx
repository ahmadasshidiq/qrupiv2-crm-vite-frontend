import { DefaultModulePage } from "@/components/backend-module-page";
import { fetchSubscriptions } from "./actions";
import { SUBSCRIPTIONS_PAGE_CONFIG } from "./page.config";

export default function SubscriptionsPage() {
  return <DefaultModulePage config={SUBSCRIPTIONS_PAGE_CONFIG} fetchPage={fetchSubscriptions} />;
}
