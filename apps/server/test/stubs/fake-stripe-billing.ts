import type {
  StripeBilling,
  StripeBillingEvent,
  StripeCheckoutSession,
  StripeSubscription,
} from '../../src/domain/application/billing/stripe-billing';
import type { BillingInterval, BillingPlan } from '../../src/domain/enterprise/value-objects/billing-plan';

export class FakeStripeBilling implements StripeBilling {
  readonly createdCustomers: Array<{ organizationId: string; email?: string; name?: string }> = [];
  readonly checkoutSessions: Array<{
    customerId: string;
    priceId: string;
    organizationId: string;
    intentId: string;
    includeTrial: boolean;
    idempotencyKey: string;
  }> = [];
  readonly portalCustomers: string[] = [];
  readonly retrievedSubscriptions: string[] = [];
  checkoutSession: StripeCheckoutSession = {
    id: 'checkout-1',
    url: 'https://stripe.example/checkout',
    expiresAt: new Date('2026-11-02T00:00:00.000Z'),
  };
  subscription: StripeSubscription | null = null;
  event: StripeBillingEvent = {
    id: 'event-1',
    type: 'customer.subscription.updated',
    createdAt: new Date('2026-11-01T00:00:00.000Z'),
    objectId: 'subscription-1',
    organizationId: 'org-1',
    checkoutSessionId: null,
    subscriptionId: 'subscription-1',
    customerId: 'customer-1',
  };

  getPriceId(plan: BillingPlan, interval: BillingInterval) {
    return `price-${plan}-${interval}`;
  }

  async createCustomer(input: { organizationId: string; email?: string; name?: string }) {
    this.createdCustomers.push(input);
    return { id: 'customer-created' };
  }

  async createCheckoutSession(input: {
    customerId: string;
    priceId: string;
    organizationId: string;
    intentId: string;
    includeTrial: boolean;
    idempotencyKey: string;
  }) {
    this.checkoutSessions.push(input);
    return this.checkoutSession;
  }

  async createPortalSession(input: { customerId: string }) {
    this.portalCustomers.push(input.customerId);
    return { url: 'https://stripe.example/portal' };
  }

  async retrieveSubscription(subscriptionId: string) {
    this.retrievedSubscriptions.push(subscriptionId);
    return this.subscription;
  }

  async cancelSubscription() {}

  async constructEvent() {
    return this.event;
  }
}
