import { env } from '@/env';

import {
  billingUpdatedEventSchema,
  type BillingUpdatedEvent,
} from './types';

export function createBillingEventSource(orgSlug: string): EventSource {
  return new EventSource(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/billing/events`,
    { withCredentials: true },
  );
}

export function parseBillingUpdatedEvent(
  data: string,
  organizationId: string,
): BillingUpdatedEvent | null {
  let value: unknown;

  try {
    value = JSON.parse(data) as unknown;
  } catch {
    return null;
  }

  const parsed = billingUpdatedEventSchema.safeParse(value);
  if (!parsed.success || parsed.data.organizationId !== organizationId) {
    return null;
  }

  return parsed.data;
}
