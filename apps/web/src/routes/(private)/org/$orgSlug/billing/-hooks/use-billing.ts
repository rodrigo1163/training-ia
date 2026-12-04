import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import { createBillingCheckout } from '@/api/billing/create-billing-checkout';
import { createBillingPortal } from '@/api/billing/create-billing-portal';
import { fetchBilling } from '@/api/billing/fetch-billing';
import { fetchBillingPlans } from '@/api/billing/fetch-billing-plans';
import type { BillingInterval, BillingPlanCode } from '@/api/billing/types';

export const billingQueryKey = (orgSlug: string) =>
  ['billing', orgSlug] as const;

export const billingPlansQueryKey = ['billing-plans'] as const;

export function billingQueryOptions(orgSlug: string) {
  return queryOptions({
    queryKey: billingQueryKey(orgSlug),
    queryFn: () => fetchBilling(orgSlug),
    refetchInterval: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

export function billingPlansQueryOptions() {
  return queryOptions({
    queryKey: billingPlansQueryKey,
    queryFn: fetchBillingPlans,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

export function useBillingQuery(orgSlug: string) {
  return useQuery(billingQueryOptions(orgSlug));
}

export function useBillingPlansQuery() {
  return useQuery(billingPlansQueryOptions());
}

export function useCreateBillingCheckoutMutation(orgSlug: string) {
  return useMutation({
    mutationFn: ({ plan, interval }: { plan: BillingPlanCode; interval: BillingInterval }) =>
      createBillingCheckout(orgSlug, plan, interval),
  });
}

export function useCreateBillingPortalMutation(orgSlug: string) {
  return useMutation({
    mutationFn: () => createBillingPortal(orgSlug),
  });
}

export function useBillingRefetch() {
  const queryClient = useQueryClient();

  return (orgSlug: string) =>
    queryClient.fetchQuery(billingQueryOptions(orgSlug));
}
