import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeOrganizationBilling } from '../../../../test/factories/make-organization-billing';
import { InMemoryOrganizationBillingRepository } from '../../../../test/repositories/in-memory-organization-billing-repository';
import { FakePaymentProvider } from '../../../../test/stubs/fake-payment-provider';
import { BillingWebhookRepository } from '../billing/webhook-repository';
import { BillingEventPublisher } from '../messaging/billing-publisher';
import type { BillingEventBilling } from '../messaging/contracts/billing';
import { GetBillingUseCase } from './get-billing';
import { HandleStripeWebhookUseCase } from './handle-stripe-webhook';

class FakeBillingEventPublisher extends BillingEventPublisher {
  readonly events: Array<{ orgId: string; billing: BillingEventBilling }> = [];

  async publish(input: { orgId: string; billing: BillingEventBilling }) {
    this.events.push(input);
  }
}

const getBilling = {
  getProjection: async () => ({
    effectivePlan: 'standard' as const,
    contractedPlan: 'standard' as const,
    status: 'active' as const,
    billingInterval: 'month' as const,
    trial: { used: false, usedAt: null, endsAt: null },
    currentPeriod: {
      start: new Date('2026-11-01T00:00:00.000Z'),
      end: new Date('2026-12-01T00:00:00.000Z'),
      quotaStart: new Date('2026-11-01T00:00:00.000Z'),
      quotaEnd: new Date('2026-12-01T00:00:00.000Z'),
      nextRenewalAt: new Date('2026-12-01T00:00:00.000Z'),
    },
    cancellation: { scheduled: false, effectiveAt: null },
    limits: { maxBots: 2, maxSources: 570, monthlyMessages: 1500 },
    usage: { bots: 0, sources: 0, messages: 0 },
    available: { bots: 2, sources: 570, messages: 1500 },
    exceeded: { bots: false, sources: false, messages: false },
    features: ['ai_model' as const],
  }),
} as unknown as GetBillingUseCase;

function makeSut(
  stripe: FakePaymentProvider,
  billing: InMemoryOrganizationBillingRepository,
  events: InMemoryBillingWebhookRepository,
  publisher = new FakeBillingEventPublisher(),
) {
  return new HandleStripeWebhookUseCase(
    stripe,
    billing,
    events,
    { pastDueGraceDays: 7 },
    publisher,
    getBilling,
  );
}

class InMemoryBillingWebhookRepository extends BillingWebhookRepository {
  registration: 'new' | 'processed' | 'retry' = 'new';
  processedEvents: string[] = [];
  failures: Array<{ eventId: string; error: string }> = [];

  async register() {
    return this.registration;
  }

  async markProcessed(_provider: string, eventId: string) {
    this.processedEvents.push(eventId);
  }

  async markFailed(_provider: string, eventId: string, error: string) {
    this.failures.push({ eventId, error });
  }
}

describe('HandleStripeWebhookUseCase', () => {
  it('acknowledges duplicate processed events without applying them again', async () => {
    const stripe = new FakePaymentProvider();
    const billing = new InMemoryOrganizationBillingRepository();
    const events = new InMemoryBillingWebhookRepository();
    events.registration = 'processed';
    const sut = makeSut(stripe, billing, events);

    const result = await sut.execute({
      rawBody: Buffer.from('{}'),
      signature: 'signature',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({ received: true, duplicate: true });
    expect(stripe.retrievedSubscriptions).toHaveLength(0);
    expect(billing.appliedSnapshots).toHaveLength(0);
    expect(events.processedEvents).toHaveLength(0);
  });

  it('loads the current subscription, applies its snapshot, and marks the event processed', async () => {
    const stripe = new FakePaymentProvider();
    stripe.subscription = {
      id: 'subscription-1',
      customerId: 'customer-1',
      priceId: 'price-standard-month',
      plan: 'standard',
      interval: 'month',
      status: 'active',
      trialEnd: null,
      currentPeriodStart: new Date('2026-11-01T00:00:00.000Z'),
      currentPeriodEnd: new Date('2026-12-01T00:00:00.000Z'),
      cancelAtPeriodEnd: false,
      canceledAt: null,
    };
    const billing = new InMemoryOrganizationBillingRepository();
    billing.items.set(
      'org-1',
      makeOrganizationBilling({
        organizationId: new UniqueEntityId('org-1'),
        stripeCustomerId: 'customer-1',
      }),
    );
    const events = new InMemoryBillingWebhookRepository();
    const publisher = new FakeBillingEventPublisher();
    const sut = makeSut(stripe, billing, events, publisher);

    const result = await sut.execute({
      rawBody: Buffer.from('{}'),
      signature: 'signature',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({ received: true, duplicate: false });
    expect(stripe.retrievedSubscriptions).toEqual(['subscription-1']);
    expect(billing.appliedSnapshots).toEqual([
      {
        provider: 'stripe',
        orgId: 'org-1',
        stripeCustomerId: 'customer-1',
        stripeSubscriptionId: 'subscription-1',
        plan: 'standard',
        interval: 'month',
        status: 'active',
        trialEndsAt: null,
        currentPeriodStart: new Date('2026-11-01T00:00:00.000Z'),
        currentPeriodEnd: new Date('2026-12-01T00:00:00.000Z'),
        cancelAtPeriodEnd: false,
        pastDueSince: null,
        gracePeriodEndsAt: null,
        eventCreatedAt: stripe.event.createdAt,
      },
    ]);
    expect(events.processedEvents).toEqual(['event-1']);
    expect(events.failures).toHaveLength(0);
    expect(publisher.events).toHaveLength(1);
    expect(publisher.events[0]).toMatchObject({ orgId: 'org-1' });
  });

  it('marks unknown organization events as ignored and processed', async () => {
    const stripe = new FakePaymentProvider();
    stripe.event = {
      ...stripe.event,
      orgId: null,
      customerId: 'unknown-customer',
    };
    const billing = new InMemoryOrganizationBillingRepository();
    const events = new InMemoryBillingWebhookRepository();
    const sut = makeSut(stripe, billing, events);

    const result = await sut.execute({
      rawBody: Buffer.from('{}'),
      signature: 'signature',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({ received: true, ignored: true });
    expect(stripe.retrievedSubscriptions).toHaveLength(0);
    expect(events.processedEvents).toEqual(['event-1']);
  });
});
