import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";

import { createBillingCheckout } from "@/api/billing/create-billing-checkout";
import { createBillingPortal } from "@/api/billing/create-billing-portal";
import { fetchBillingPlans } from "@/api/billing/fetch-billing-plans";
import type { BillingInterval, BillingPlanCode } from "@/api/billing/types";

export {
  billingQueryKey,
  billingQueryOptions,
  useBillingQuery,
  useBillingRefetch,
} from "../../-hooks/use-organization-billing";

export const billingPlansQueryKey = ["billing-plans"] as const;

export function billingPlansQueryOptions() {
  return queryOptions({
    queryKey: billingPlansQueryKey,
    queryFn: fetchBillingPlans,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

export function useBillingPlansQuery() {
  return useQuery(billingPlansQueryOptions());
}

export function useCreateBillingCheckoutMutation(orgSlug: string) {
  return useMutation({
    mutationFn: ({
      plan,
      interval,
    }: {
      plan: BillingPlanCode;
      interval: BillingInterval;
    }) => createBillingCheckout(orgSlug, plan, interval),
  });
}

export function useCreateBillingPortalMutation(orgSlug: string) {
  return useMutation({
    mutationFn: () => createBillingPortal(orgSlug),
  });
}
