import type {
  BillingInterval,
  BillingPlan,
} from '../../enterprise/value-objects/billing-plan';

export interface StripeCheckoutSession {
  id: string;
  url: string;
  expiresAt: Date;
}

export interface StripeSubscription {
  id: string;
  customerId: string;
  priceId: string | null;
  plan: BillingPlan | null;
  interval: BillingInterval | null;
  status: string;
  trialEnd: Date | null;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: Date | null;
}

export interface StripeBillingEvent {
  id: string;
  type: string;
  createdAt: Date;
  objectId: string | null;
  organizationId: string | null;
  checkoutSessionId: string | null;
  subscriptionId: string | null;
  customerId: string | null;
}

export abstract class StripeBilling {
  abstract getPriceId(
    plan: BillingPlan,
    interval: BillingInterval,
  ): string;

  abstract createCustomer(input: {
    organizationId: string;
    email?: string;
    name?: string;
  }): Promise<{ id: string }>;

  abstract createCheckoutSession(input: {
    customerId: string;
    priceId: string;
    organizationId: string;
    intentId: string;
    includeTrial: boolean;
    idempotencyKey: string;
  }): Promise<StripeCheckoutSession>;

  abstract createPortalSession(input: {
    customerId: string;
  }): Promise<{ url: string }>;

  abstract retrieveSubscription(
    subscriptionId: string,
  ): Promise<StripeSubscription | null>;

  abstract cancelSubscription(subscriptionId: string): Promise<void>;

  abstract constructEvent(
    rawBody: Buffer,
    signature: string,
  ): Promise<StripeBillingEvent>;
}
