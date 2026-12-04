import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeOrganizationBilling } from '../../../../test/factories/make-organization-billing';
import { InMemoryOrganizationBillingRepository } from '../../../../test/repositories/in-memory-organization-billing-repository';
import { FakePaymentProvider } from '../../../../test/stubs/fake-payment-provider';
import { BillingWebhookRepository } from '../billing/webhook-repository';
import { HandleStripeWebhookUseCase } from './handle-stripe-webhook';

class InMemoryBillingWebhookRepository extends BillingWebhookRepository {
  registration: 'new' | 'processed' | 'retry' = 'new';
  processedEvents: string[] = [];
  failures: Array<{ eventId: string; error: string }> = [];

  async register() {
    return this.registration;
  }

  async markProcessed(eventId: string) {
    this.processedEvents.push(eventId);
  }

  async markFailed(eventId: string, error: string) {
    this.failures.push({ eventId, error });
  }
}

describe('HandleStripeWebhookUseCase', () => {
  it('acknowledges duplicate processed events without applying them again', async () => {
    const stripe = new FakePaymentProvider();
    const billing = new InMemoryOrganizationBillingRepository();
    const events = new InMemoryBillingWebhookRepository();
    events.registration = 'processed';
    const sut = new HandleStripeWebhookUseCase(stripe, billing, events, {
      pastDueGraceDays: 7,
    });

    const result = await sut.execute(Buffer.from('{}'), 'signature');

    expect(result).toEqual({ received: true, duplicate: true });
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
    billing.items.set('org-1', makeOrganizationBilling({
      organizationId: new UniqueEntityId('org-1'),
      stripeCustomerId: 'customer-1',
    }));
    const events = new InMemoryBillingWebhookRepository();
    const sut = new HandleStripeWebhookUseCase(stripe, billing, events, {
      pastDueGraceDays: 7,
    });

    const result = await sut.execute(Buffer.from('{}'), 'signature');

    expect(result).toEqual({ received: true, duplicate: false });
    expect(stripe.retrievedSubscriptions).toEqual(['subscription-1']);
    expect(billing.appliedSnapshots).toEqual([
      {
        organizationId: 'org-1',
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
  });

  it('marks unknown organization events as ignored and processed', async () => {
    const stripe = new FakePaymentProvider();
    stripe.event = { ...stripe.event, organizationId: null, customerId: 'unknown-customer' };
    const billing = new InMemoryOrganizationBillingRepository();
    const events = new InMemoryBillingWebhookRepository();
    const sut = new HandleStripeWebhookUseCase(stripe, billing, events, {
      pastDueGraceDays: 7,
    });

    const result = await sut.execute(Buffer.from('{}'), 'signature');

    expect(result).toEqual({ received: true, ignored: true });
    expect(stripe.retrievedSubscriptions).toHaveLength(0);
    expect(events.processedEvents).toEqual(['event-1']);
  });
});
