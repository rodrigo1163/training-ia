import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { OrganizationBilling } from '@/domain/enterprise/entities/organization-billing';
import type {
  BillingInterval,
  BillingPlanCode,
  BillingSubscriptionStatus,
} from '@/domain/enterprise/value-objects/billing-plan';
import type { OrganizationBilling as PrismaOrganizationBilling } from '../../../../../prisma/generated/prisma/client';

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
