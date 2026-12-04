import type {
  BillingInterval,
  BillingPlanCode,
} from '../../enterprise/value-objects/billing-plan';

export type PaymentProviderType = 'stripe' | 'mercado_pago' | 'asaas';

export interface CreateCustomerInput {
  organizationId: string;
  email?: string;
  name?: string;
}

export interface PaymentCustomer {
  id: string;
}

export interface CreateCheckoutInput {
  customerId: string;
  plan: Exclude<BillingPlanCode, 'free'>;
  interval: BillingInterval;
  organizationId: string;
  intentId: string;
  trialDays: number | null;
  idempotencyKey: string;
  organizationSlug?: string;
}

export interface PaymentCheckoutSession {
  id: string;
  url: string;
  expiresAt: Date;
}

export interface CreatePortalInput {
  customerId: string;
  organizationSlug?: string;
}

export interface PaymentPortalSession {
  url: string;
}

export interface PaymentPrice {
  amount: number;
  currency: string;
}

export type PaidBillingPlanCode = Exclude<BillingPlanCode, 'free'>;
export type PaymentPlanPrices = Record<
  PaidBillingPlanCode,
  Record<BillingInterval, PaymentPrice>
>;

export interface PaymentSubscription {
  id: string;
  customerId: string;
  priceId: string | null;
  plan: BillingPlanCode | null;
  interval: BillingInterval | null;
  status: string;
  trialEnd: Date | null;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  canceledAt: Date | null;
}

export interface PaymentEvent {
  id: string;
  type: string;
  createdAt: Date;
  objectId: string | null;
  organizationId: string | null;
  checkoutSessionId: string | null;
  subscriptionId: string | null;
  customerId: string | null;
}

export abstract class PaymentProvider {
  abstract getPlanPrices(): Promise<PaymentPlanPrices>;

  abstract createCustomer(input: CreateCustomerInput): Promise<PaymentCustomer>;

  abstract createCheckoutSession(
    input: CreateCheckoutInput,
  ): Promise<PaymentCheckoutSession>;

  abstract createPortalSession(input: CreatePortalInput): Promise<PaymentPortalSession>;

  abstract retrieveSubscription(
    subscriptionId: string,
  ): Promise<PaymentSubscription | null>;

  abstract cancelSubscriptionImmediately(subscriptionId: string): Promise<void>;

  abstract parseWebhookEvent(rawBody: Buffer, signature: string): Promise<PaymentEvent>;
}
