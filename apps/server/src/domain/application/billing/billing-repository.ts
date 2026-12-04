import type { OrganizationBilling } from '../../enterprise/entities/organization-billing';
import type { PaymentProviderType } from '../payments/payment-provider';
import type {
  BillingInterval,
  BillingPlanCode,
  BillingSubscriptionStatus,
} from '../../enterprise/value-objects/billing-plan';

export interface CheckoutIntentReservation {
  provider: PaymentProviderType;
  intentId: string;
  includeTrial: boolean;
  plan: BillingPlanCode;
  interval: BillingInterval;
  existingSessionId: string | null;
  existingSessionUrl: string | null;
}

export interface CheckoutSessionDetails {
  intentId: string;
  sessionId: string;
  url: string;
  expiresAt: Date;
}

export interface SubscriptionSnapshot {
  provider: PaymentProviderType;
  organizationId: string;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  plan: BillingPlanCode | null;
  interval: BillingInterval | null;
  status: BillingSubscriptionStatus | null;
  trialEndsAt: Date | null;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  pastDueSince: Date | null;
  gracePeriodEndsAt: Date | null;
  eventCreatedAt: Date;
}

export abstract class OrganizationBillingRepository {
  abstract ensureForOrganization(
    organizationId: string,
    anchorAt?: Date,
  ): Promise<OrganizationBilling>;

  abstract findByOrganizationId(
    organizationId: string,
  ): Promise<OrganizationBilling | null>;

  abstract findByStripeCustomerId(
    stripeCustomerId: string,
  ): Promise<OrganizationBilling | null>;

  abstract findByStripeSubscriptionId(
    stripeSubscriptionId: string,
  ): Promise<OrganizationBilling | null>;

  abstract reserveCheckoutIntent(input: {
    organizationId: string;
    provider: PaymentProviderType;
    plan: BillingPlanCode;
    interval: BillingInterval;
    now: Date;
    expiresAt: Date;
  }): Promise<CheckoutIntentReservation>;

  abstract attachCheckoutSession(
    organizationId: string,
    details: CheckoutSessionDetails,
  ): Promise<void>;

  abstract markCheckoutCompleted(
    organizationId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
  ): Promise<void>;

  abstract applySubscriptionSnapshot(
    snapshot: SubscriptionSnapshot,
  ): Promise<OrganizationBilling>;

  abstract updateCustomerId(
    organizationId: string,
    stripeCustomerId: string,
  ): Promise<void>;
}
