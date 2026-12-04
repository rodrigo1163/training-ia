import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  OrganizationBilling,
  type OrganizationBillingProps,
} from '../../src/domain/enterprise/entities/organization-billing';

export function makeOrganizationBilling(
  override: Partial<OrganizationBillingProps> = {},
) {
  return OrganizationBilling.create({
    organizationId: new UniqueEntityId('org-1'),
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    contractedPlan: null,
    billingInterval: null,
    subscriptionStatus: null,
    trialUsedAt: null,
    trialEndsAt: null,
    currentPeriodStart: null,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    pastDueSince: null,
    gracePeriodEndsAt: null,
    quotaAnchorAt: new Date('2026-01-01T00:00:00.000Z'),
    quotaAnchorDay: 1,
    lastStripeEventCreatedAt: null,
    activeCheckoutIntentId: null,
    activeCheckoutSessionId: null,
    activeCheckoutUrl: null,
    activeCheckoutPlan: null,
    activeCheckoutInterval: null,
    activeCheckoutExpiresAt: null,
    activeCheckoutIncludeTrial: false,
    activeCheckoutStatus: null,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...override,
  });
}
