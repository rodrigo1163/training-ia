import { describe, expect, it, vi } from 'vitest';

import { RedisBillingEventHub } from './redis-billing-event-hub';

describe('RedisBillingEventHub', () => {
  it('delivers valid events only to listeners of the matching organization', async () => {
    const messageHandlers: Array<(channel: string, payload: string) => void> =
      [];
    const redis = {
      subscriber: {
        subscribe: vi.fn(),
        on: vi.fn(
          (
            _event: string,
            handler: (channel: string, payload: string) => void,
          ) => {
            messageHandlers.push(handler);
          },
        ),
        off: vi.fn(),
      },
    };
    const hub = new RedisBillingEventHub(redis as never);
    const firstListener = vi.fn();
    const secondListener = vi.fn();

    await hub.onModuleInit();
    const unsubscribeFirst = hub.subscribe('org-1', firstListener);
    hub.subscribe('org-2', secondListener);

    messageHandlers[0]?.('billing.updated', JSON.stringify(makeEvent('org-1')));

    expect(firstListener).toHaveBeenCalledOnce();
    expect(secondListener).not.toHaveBeenCalled();

    unsubscribeFirst();
    messageHandlers[0]?.('billing.updated', JSON.stringify(makeEvent('org-1')));
    expect(firstListener).toHaveBeenCalledOnce();
  });

  it('discards invalid payloads', async () => {
    const handler = vi.fn();
    const redis = {
      subscriber: {
        subscribe: vi.fn(),
        on: vi.fn(
          (
            _event: string,
            callback: (channel: string, payload: string) => void,
          ) => {
            callback(
              'billing.updated',
              JSON.stringify({ type: 'billing.updated' }),
            );
          },
        ),
        off: vi.fn(),
      },
    };
    const hub = new RedisBillingEventHub(redis as never);

    await hub.onModuleInit();
    hub.subscribe('org-1', handler);

    expect(handler).not.toHaveBeenCalled();
  });
});

function makeEvent(orgId: string) {
  const date = '2026-12-01T00:00:00.000Z';
  return {
    type: 'billing.updated',
    organizationId: orgId,
    updatedAt: date,
    billing: {
      effectivePlan: 'standard',
      contractedPlan: 'standard',
      status: 'active',
      billingInterval: 'month',
      trial: { used: false, usedAt: null, endsAt: null },
      currentPeriod: {
        start: date,
        end: date,
        quotaStart: date,
        quotaEnd: date,
        nextRenewalAt: date,
      },
      cancellation: { scheduled: false, effectiveAt: null },
      limits: { maxBots: 2, maxSources: 570, monthlyMessages: 1500 },
      usage: { bots: 0, sources: 0, messages: 0 },
      available: { bots: 2, sources: 570, messages: 1500 },
      exceeded: { bots: false, sources: false, messages: false },
      features: ['ai_model'],
    },
  };
}
