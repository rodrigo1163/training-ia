import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import {
  createBillingEventSource,
  parseBillingUpdatedEvent,
} from '@/api/billing/billing-events';
import type { Billing } from '@/api/billing/types';

import { billingQueryKey, billingQueryOptions } from './use-billing';

export function useBillingEvents({
  orgSlug,
  organizationId,
  onBillingUpdated,
}: {
  orgSlug: string;
  organizationId: string;
  onBillingUpdated?: () => void;
}) {
  const queryClient = useQueryClient();

  useEffect(() => {
    const eventSource = createBillingEventSource(orgSlug);
    const recoverBilling = () => {
      void queryClient.fetchQuery(billingQueryOptions(orgSlug)).catch(() => {
        // The query exposes the error state to the page and can be retried there.
      });
    };
    const updateBilling = (event: MessageEvent<string>) => {
      const payload = parseBillingUpdatedEvent(event.data, organizationId);
      if (!payload) return;

      const current = queryClient.getQueryData<Billing>(
        billingQueryKey(orgSlug),
      );

      if (!current) {
        recoverBilling();
      } else {
        queryClient.setQueryData<Billing>(billingQueryKey(orgSlug), {
          ...current,
          ...payload.billing,
          canManageBilling: current.canManageBilling,
        });
      }

      onBillingUpdated?.();
    };

    eventSource.addEventListener('connected', recoverBilling);
    eventSource.addEventListener('billing.updated', updateBilling);

    return () => eventSource.close();
  }, [onBillingUpdated, orgSlug, organizationId, queryClient]);
}
