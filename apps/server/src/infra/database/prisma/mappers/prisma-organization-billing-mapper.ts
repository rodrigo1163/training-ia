import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { OrganizationBilling } from '@/domain/enterprise/entities/organization-billing';
import type {
  BillingInterval,
  BillingPlanCode,
  BillingSubscriptionStatus,
} from '@/domain/enterprise/value-objects/billing-plan';
import type { OrganizationBilling as PrismaOrganizationBilling } from '../../../../../prisma/generated/prisma/client';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';
import {
  BillingInterval as PrismaBillingInterval,
  BillingPlan as PrismaBillingPlan,
  BillingSubscriptionStatus as PrismaBillingSubscriptionStatus,
  CheckoutIntentStatus as PrismaCheckoutIntentStatus,
  PaymentProviderType as PrismaPaymentProviderType,
} from '../../../../../prisma/generated/prisma/enums';
import type {
  CheckoutIntentReservation,
  SubscriptionSnapshot,
} from '@/domain/application/billing/billing-repository';
import type { PaymentProviderType } from '@/domain/application/payments/payment-provider';

export interface PrismaCheckoutIntentRow {
  id: string;
  activeCheckoutIntentId: string | null;
  activeCheckoutExternalId: string | null;
  activeCheckoutProvider: string | null;
  activeCheckoutUrl: string | null;
  activeCheckoutExpiresAt: Date | null;
  activeCheckoutStatus: string | null;
  activeCheckoutPlan: string | null;
  activeCheckoutInterval: string | null;
  activeCheckoutIncludeTrial: boolean;
  trialUsedAt: Date | null;
}

const planToDomain = (value: string | null): BillingPlanCode | null =>
  value ? (value.toLowerCase() as BillingPlanCode) : null;

const intervalToDomain = (value: string | null): BillingInterval | null =>
  value ? (value.toLowerCase() as BillingInterval) : null;

const statusToDomain = (
  value: string | null,
): BillingSubscriptionStatus | null =>
  value ? (value.toLowerCase() as BillingSubscriptionStatus) : null;

const checkoutStatusToDomain = (
  value: string | null,
): 'open' | 'completed' | 'expired' | 'canceled' | null =>
  value
    ? (value.toLowerCase() as 'open' | 'completed' | 'expired' | 'canceled')
    : null;

export class PrismaOrganizationBillingMapper {
  static toPrisma(
    billing: OrganizationBilling,
  ): Prisma.OrganizationBillingUncheckedCreateInput {
    return {
      id: billing.id.toString(),
      organizationId: billing.organizationId.toString(),
      provider:
        billing.stripeCustomerId || billing.stripeSubscriptionId
          ? PrismaPaymentProviderType.STRIPE
          : null,
      externalCustomerId: billing.stripeCustomerId,
      externalSubscriptionId: billing.stripeSubscriptionId,
      contractedPlan: this.planToPrisma(billing.contractedPlan),
      billingInterval: this.intervalToPrisma(billing.billingInterval),
      subscriptionStatus: this.statusToPrisma(billing.subscriptionStatus),
      trialUsedAt: billing.trialUsedAt,
      trialEndsAt: billing.trialEndsAt,
      currentPeriodStart: billing.currentPeriodStart,
      currentPeriodEnd: billing.currentPeriodEnd,
      cancelAtPeriodEnd: billing.cancelAtPeriodEnd,
      pastDueSince: billing.pastDueSince,
      gracePeriodEndsAt: billing.gracePeriodEndsAt,
      quotaAnchorAt: billing.quotaAnchorAt,
      quotaAnchorDay: billing.quotaAnchorDay,
      lastProviderEventCreatedAt: billing.lastStripeEventCreatedAt,
      activeCheckoutIntentId: billing.activeCheckoutIntentId,
      activeCheckoutProvider: billing.activeCheckoutIntentId
        ? PrismaPaymentProviderType.STRIPE
        : null,
      activeCheckoutExternalId: billing.activeCheckoutSessionId,
      activeCheckoutUrl: billing.activeCheckoutUrl,
      activeCheckoutPlan: this.planToPrisma(billing.activeCheckoutPlan),
      activeCheckoutInterval: this.intervalToPrisma(
        billing.activeCheckoutInterval,
      ),
      activeCheckoutExpiresAt: billing.activeCheckoutExpiresAt,
      activeCheckoutIncludeTrial: billing.activeCheckoutIncludeTrial,
      activeCheckoutStatus: billing.activeCheckoutStatus
        ? (billing.activeCheckoutStatus.toUpperCase() as keyof typeof PrismaCheckoutIntentStatus)
        : null,
      createdAt: billing.createdAt,
      updatedAt: billing.updatedAt,
    };
  }

  static planToPrisma(value: BillingPlanCode | null) {
    return value
      ? (value.toUpperCase() as keyof typeof PrismaBillingPlan)
      : null;
  }

  static intervalToPrisma(value: BillingInterval | null) {
    return value
      ? (value.toUpperCase() as keyof typeof PrismaBillingInterval)
      : null;
  }

  static statusToPrisma(value: BillingSubscriptionStatus | null) {
    return value
      ? (value.toUpperCase() as keyof typeof PrismaBillingSubscriptionStatus)
      : null;
  }

  static providerToPrisma(value: PaymentProviderType) {
    return value.toUpperCase() as keyof typeof PrismaPaymentProviderType;
  }

  static toPrismaCreate(input: {
    organizationId: string;
    anchorAt: Date;
  }): Prisma.OrganizationBillingUncheckedCreateInput {
    return {
      id: `organization-billing:${input.organizationId}`,
      organizationId: input.organizationId,
      quotaAnchorAt: input.anchorAt,
      quotaAnchorDay: input.anchorAt.getUTCDate(),
      activeCheckoutIncludeTrial: false,
    };
  }

  static checkoutIntentToPrismaUpdate(input: {
    intentId: string;
    provider: PaymentProviderType;
    plan: BillingPlanCode;
    interval: BillingInterval;
    expiresAt: Date;
    includeTrial: boolean;
  }): Prisma.OrganizationBillingUncheckedUpdateInput {
    return {
      activeCheckoutIntentId: input.intentId,
      activeCheckoutProvider: this.providerToPrisma(input.provider),
      activeCheckoutExternalId: null,
      activeCheckoutUrl: null,
      activeCheckoutPlan: this.planToPrisma(input.plan),
      activeCheckoutInterval: this.intervalToPrisma(input.interval),
      activeCheckoutExpiresAt: input.expiresAt,
      activeCheckoutIncludeTrial: input.includeTrial,
      activeCheckoutStatus: PrismaCheckoutIntentStatus.OPEN,
    };
  }

  static attachCheckoutSessionToPrismaUpdate(input: {
    sessionId: string;
    url: string;
    expiresAt: Date;
  }): Prisma.OrganizationBillingUncheckedUpdateInput {
    return {
      activeCheckoutExternalId: input.sessionId,
      activeCheckoutUrl: input.url,
      activeCheckoutExpiresAt: input.expiresAt,
    };
  }

  static checkoutCompletedToPrismaUpdate(input: {
    customerId: string;
    subscriptionId: string;
  }): Prisma.OrganizationBillingUncheckedUpdateInput {
    return {
      provider: PrismaPaymentProviderType.STRIPE,
      activeCheckoutProvider: null,
      externalCustomerId: input.customerId,
      externalSubscriptionId: input.subscriptionId,
      activeCheckoutIntentId: null,
      activeCheckoutExternalId: null,
      activeCheckoutUrl: null,
      activeCheckoutPlan: null,
      activeCheckoutInterval: null,
      activeCheckoutExpiresAt: null,
      activeCheckoutIncludeTrial: false,
      activeCheckoutStatus: PrismaCheckoutIntentStatus.COMPLETED,
    };
  }

  static subscriptionToPrismaUpdate(
    snapshot: SubscriptionSnapshot,
    currentTrialUsedAt: Date | null,
  ): Prisma.OrganizationBillingUncheckedUpdateInput {
    return {
      provider: this.providerToPrisma(snapshot.provider),
      externalCustomerId: snapshot.stripeCustomerId,
      externalSubscriptionId: snapshot.stripeSubscriptionId,
      contractedPlan: this.planToPrisma(snapshot.plan),
      billingInterval: this.intervalToPrisma(snapshot.interval),
      subscriptionStatus: this.statusToPrisma(snapshot.status),
      trialEndsAt: snapshot.trialEndsAt,
      currentPeriodStart: snapshot.currentPeriodStart,
      currentPeriodEnd: snapshot.currentPeriodEnd,
      cancelAtPeriodEnd: snapshot.cancelAtPeriodEnd,
      pastDueSince: snapshot.pastDueSince,
      gracePeriodEndsAt: snapshot.gracePeriodEndsAt,
      trialUsedAt:
        snapshot.trialEndsAt !== null && currentTrialUsedAt === null
          ? snapshot.eventCreatedAt
          : undefined,
      lastProviderEventCreatedAt: snapshot.eventCreatedAt,
    };
  }

  static customerToPrismaUpdate(
    customerId: string,
  ): Prisma.OrganizationBillingUncheckedUpdateInput {
    return {
      provider: PrismaPaymentProviderType.STRIPE,
      externalCustomerId: customerId,
    };
  }

  static checkoutIntentToDomain(
    row: PrismaCheckoutIntentRow,
    provider: PaymentProviderType,
  ): CheckoutIntentReservation {
    return {
      intentId: row.activeCheckoutIntentId ?? '',
      provider,
      includeTrial: row.activeCheckoutIncludeTrial,
      plan: row.activeCheckoutPlan?.toLowerCase() as BillingPlanCode,
      interval: row.activeCheckoutInterval?.toLowerCase() as BillingInterval,
      existingSessionId: row.activeCheckoutExternalId,
      existingSessionUrl: row.activeCheckoutUrl,
    };
  }

  static toDomain(raw: PrismaOrganizationBilling) {
    return OrganizationBilling.create(
      {
        organizationId: new UniqueEntityId(raw.organizationId),
        stripeCustomerId: raw.externalCustomerId,
        stripeSubscriptionId: raw.externalSubscriptionId,
        contractedPlan: planToDomain(raw.contractedPlan),
        billingInterval: intervalToDomain(raw.billingInterval),
        subscriptionStatus: statusToDomain(raw.subscriptionStatus),
        trialUsedAt: raw.trialUsedAt,
        trialEndsAt: raw.trialEndsAt,
        currentPeriodStart: raw.currentPeriodStart,
        currentPeriodEnd: raw.currentPeriodEnd,
        cancelAtPeriodEnd: raw.cancelAtPeriodEnd,
        pastDueSince: raw.pastDueSince,
        gracePeriodEndsAt: raw.gracePeriodEndsAt,
        quotaAnchorAt: raw.quotaAnchorAt,
        quotaAnchorDay: raw.quotaAnchorDay,
        lastStripeEventCreatedAt: raw.lastProviderEventCreatedAt,
        activeCheckoutIntentId: raw.activeCheckoutIntentId,
        activeCheckoutSessionId: raw.activeCheckoutExternalId,
        activeCheckoutUrl: raw.activeCheckoutUrl,
        activeCheckoutPlan: planToDomain(raw.activeCheckoutPlan),
        activeCheckoutInterval: intervalToDomain(raw.activeCheckoutInterval),
        activeCheckoutExpiresAt: raw.activeCheckoutExpiresAt,
        activeCheckoutIncludeTrial: raw.activeCheckoutIncludeTrial,
        activeCheckoutStatus: checkoutStatusToDomain(raw.activeCheckoutStatus),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }
}
