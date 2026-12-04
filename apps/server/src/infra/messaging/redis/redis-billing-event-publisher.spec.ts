import { describe, expect, it, vi } from 'vitest';

import { RedisBillingEventPublisher } from './redis-billing-event-publisher';

describe('RedisBillingEventPublisher', () => {
  it('publishes the complete billing projection to the billing channel', async () => {
    const publish = vi.fn(async (_channel: string, _payload: string) => 1);
    const publisher = new RedisBillingEventPublisher({ client: { publish } } as never);
    const billing = {
      effectivePlan: 'free' as const,
      contractedPlan: null,
      status: null,
      billingInterval: null,
      trial: { used: false, usedAt: null, endsAt: null },
      currentPeriod: {
        start: null,
        end: null,
        quotaStart: '2026-12-01T00:00:00.000Z',
        quotaEnd: '2027-01-01T00:00:00.000Z',
        nextRenewalAt: '2027-01-01T00:00:00.000Z',
      },
      cancellation: { scheduled: false, effectiveAt: null },
      limits: { maxBots: 1, maxSources: 25, monthlyMessages: 150 },
      usage: { bots: 0, sources: 0, messages: 0 },
      available: { bots: 1, sources: 25, messages: 150 },
      exceeded: { bots: false, sources: false, messages: false },
      features: ['ai_model' as const],
    };

    await publisher.publish({ organizationId: 'org-1', billing });

    expect(publish).toHaveBeenCalledWith(
      'billing.updated',
      expect.stringContaining('"organizationId":"org-1"'),
    );
    expect(JSON.parse(publish.mock.calls[0]?.[1] as string)).toMatchObject({
      type: 'billing.updated',
      organizationId: 'org-1',
      billing,
    });
  });

  it('does not propagate Redis publication failures', async () => {
    const publisher = new RedisBillingEventPublisher({
      client: { publish: vi.fn().mockRejectedValue(new Error('Redis down')) },
    } as never);

    await expect(
      publisher.publish({
        organizationId: 'org-1',
        billing: {
          effectivePlan: 'free',
          contractedPlan: null,
          status: null,
          billingInterval: null,
          trial: { used: false, usedAt: null, endsAt: null },
          currentPeriod: {
            start: null,
            end: null,
            quotaStart: '2026-12-01T00:00:00.000Z',
            quotaEnd: '2027-01-01T00:00:00.000Z',
            nextRenewalAt: '2027-01-01T00:00:00.000Z',
          },
          cancellation: { scheduled: false, effectiveAt: null },
          limits: { maxBots: 1, maxSources: 25, monthlyMessages: 150 },
          usage: { bots: 0, sources: 0, messages: 0 },
          available: { bots: 1, sources: 25, messages: 150 },
          exceeded: { bots: false, sources: false, messages: false },
          features: ['ai_model'],
        },
      }),
    ).resolves.toBeUndefined();
  });
});
