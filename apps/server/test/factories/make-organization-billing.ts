import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { Injectable } from '@nestjs/common';
import {
  OrganizationBilling,
  type OrganizationBillingProps,
} from '../../src/domain/enterprise/entities/organization-billing';
import { PrismaOrganizationBillingMapper } from '../../src/infra/database/prisma/mappers/prisma-organization-billing-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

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

@Injectable()
export class OrganizationBillingFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaOrganizationBilling(
    data: Partial<OrganizationBillingProps> = {},
    id?: UniqueEntityId,
  ): Promise<OrganizationBilling> {
    const billing = OrganizationBilling.create(
      {
        organizationId: new UniqueEntityId(),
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
        quotaAnchorAt: new Date(),
        quotaAnchorDay: new Date().getUTCDate(),
        lastStripeEventCreatedAt: null,
        activeCheckoutIntentId: null,
        activeCheckoutSessionId: null,
        activeCheckoutUrl: null,
        activeCheckoutPlan: null,
        activeCheckoutInterval: null,
        activeCheckoutExpiresAt: null,
        activeCheckoutIncludeTrial: false,
        activeCheckoutStatus: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...data,
      },
      id,
    );

    await this.prisma.organizationBilling.create({
      data: PrismaOrganizationBillingMapper.toPrisma(billing),
    });

    return billing;
  }
}
