import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchBilling } from "@/api/billing/fetch-billing";

export const billingQueryKey = (orgSlug: string) =>
  ["billing", orgSlug] as const;

export function billingQueryOptions(orgSlug: string) {
  return queryOptions({
    queryKey: billingQueryKey(orgSlug),
    queryFn: () => fetchBilling(orgSlug),
    refetchInterval: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

export function useBillingQuery(orgSlug: string) {
  return useQuery(billingQueryOptions(orgSlug));
}

export function useBillingRefetch() {
  const queryClient = useQueryClient();

  return (orgSlug: string) =>
    queryClient.fetchQuery(billingQueryOptions(orgSlug));
}
