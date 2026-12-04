import type {
  CreateCheckoutInput,
  CreateCustomerInput,
  CreatePortalInput,
  PaymentCheckoutSession,
  PaymentEvent,
  PaymentSubscription,
} from '../../src/domain/application/payments/payment-provider';
import { PaymentProvider } from '../../src/domain/application/payments/payment-provider';

export class FakePaymentProvider implements PaymentProvider {
  readonly createdCustomers: CreateCustomerInput[] = [];
  readonly checkoutSessions: CreateCheckoutInput[] = [];
  readonly portalCustomers: string[] = [];
  readonly retrievedSubscriptions: string[] = [];
  checkoutSession: PaymentCheckoutSession = {
    id: 'checkout-1',
    url: 'https://stripe.example/checkout',
    expiresAt: new Date('2026-11-02T00:00:00.000Z'),
  };
  subscription: PaymentSubscription | null = null;
  event: PaymentEvent = {
    id: 'event-1',
    type: 'customer.subscription.updated',
    createdAt: new Date('2026-11-01T00:00:00.000Z'),
    objectId: 'subscription-1',
    organizationId: 'org-1',
    checkoutSessionId: null,
    subscriptionId: 'subscription-1',
    customerId: 'customer-1',
  };

  async createCustomer(input: CreateCustomerInput) {
    this.createdCustomers.push(input);
    return { id: 'customer-created' };
  }

  async createCheckoutSession(input: CreateCheckoutInput) {
    this.checkoutSessions.push(input);
    return this.checkoutSession;
  }

  async createPortalSession(input: CreatePortalInput) {
    this.portalCustomers.push(input.customerId);
    return { url: 'https://stripe.example/portal' };
  }

  async retrieveSubscription(subscriptionId: string) {
    this.retrievedSubscriptions.push(subscriptionId);
    return this.subscription;
  }

  async cancelSubscriptionImmediately() {}

  async parseWebhookEvent() {
    return this.event;
  }
}
