import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import {
  BillingInterval as PrismaBillingInterval,
  BillingPlan as PrismaBillingPlan,
  BillingSubscriptionStatus as PrismaBillingSubscriptionStatus,
  CheckoutIntentStatus as PrismaCheckoutIntentStatus,
  PaymentProviderType as PrismaPaymentProviderType,
} from '../../../../../prisma/generated/prisma/enums';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  OrganizationBillingRepository,
  type CheckoutIntentReservation,
  type CheckoutSessionDetails,
  type SubscriptionSnapshot,
} from '@/domain/application/billing/billing-repository';
import type {
  BillingInterval,
  BillingPlanCode,
  BillingSubscriptionStatus,
} from '@/domain/enterprise/value-objects/billing-plan';
import type { PaymentProviderType as DomainPaymentProviderType } from '@/domain/application/payments/payment-provider';
import { PrismaService } from '../prisma.service';
import { PrismaOrganizationBillingMapper } from '../mappers/prisma-organization-billing-mapper';

const planToPrisma = (value: BillingPlanCode | null) =>
  value ? (value.toUpperCase() as keyof typeof PrismaBillingPlan) : null;

const intervalToPrisma = (value: BillingInterval | null) =>
  value ? (value.toUpperCase() as keyof typeof PrismaBillingInterval) : null;

const statusToPrisma = (value: BillingSubscriptionStatus | null) =>
  value
    ? (value.toUpperCase() as keyof typeof PrismaBillingSubscriptionStatus)
    : null;

@Injectable()
export class PrismaOrganizationBillingRepository extends OrganizationBillingRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async ensureForOrganization(organizationId: string, anchorAt = new Date()) {
    const existing = await this.prisma.organizationBilling.findUnique({
      where: { organizationId },
    });

    if (existing) return PrismaOrganizationBillingMapper.toDomain(existing);

    const created = await this.prisma.organizationBilling.upsert({
      where: { organizationId },
      create: {
        id: `organization-billing:${organizationId}`,
        organizationId,
        quotaAnchorAt: anchorAt,
        quotaAnchorDay: anchorAt.getUTCDate(),
        activeCheckoutIncludeTrial: false,
      },
      update: {},
    });

    return PrismaOrganizationBillingMapper.toDomain(created);
  }

  async findByOrganizationId(organizationId: string) {
    const billing = await this.prisma.organizationBilling.findUnique({
      where: { organizationId },
    });

    return billing ? PrismaOrganizationBillingMapper.toDomain(billing) : null;
  }

  async findByStripeCustomerId(stripeCustomerId: string) {
    const billing = await this.prisma.organizationBilling.findUnique({
      where: {
        provider_externalCustomerId: {
          provider: PrismaPaymentProviderType.STRIPE,
          externalCustomerId: stripeCustomerId,
        },
      },
    });

    return billing ? PrismaOrganizationBillingMapper.toDomain(billing) : null;
  }

  async findByStripeSubscriptionId(stripeSubscriptionId: string) {
    const billing = await this.prisma.organizationBilling.findUnique({
      where: {
        provider_externalSubscriptionId: {
          provider: PrismaPaymentProviderType.STRIPE,
          externalSubscriptionId: stripeSubscriptionId,
        },
      },
    });

    return billing ? PrismaOrganizationBillingMapper.toDomain(billing) : null;
  }

  async reserveCheckoutIntent(input: {
    organizationId: string;
    provider: DomainPaymentProviderType;
    plan: BillingPlanCode;
    interval: BillingInterval;
    now: Date;
    expiresAt: Date;
  }): Promise<CheckoutIntentReservation> {
    await this.ensureForOrganization(input.organizationId, input.now);
    const schema = this.prisma.databaseSchema ?? 'public';
    const billingTable = Prisma.raw(
      `"${schema.replaceAll('"', '""')}"."organization_billing"`,
    );
    return this.prisma.$transaction(async (transaction) => {
      const rows = await transaction.$queryRaw<
        Array<{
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
        }>
      >(Prisma.sql`
        SELECT "id", "activeCheckoutIntentId", "activeCheckoutExternalId", "activeCheckoutProvider",
          "activeCheckoutUrl", "activeCheckoutExpiresAt", "activeCheckoutStatus",
          "activeCheckoutPlan", "activeCheckoutInterval", "activeCheckoutIncludeTrial",
          "trialUsedAt"
        FROM ${billingTable}
        WHERE "organizationId" = ${input.organizationId}
        FOR UPDATE
      `);

      if (rows.length === 0) {
        throw new Error('BILLING_STATE_NOT_FOUND');
      }

      const current = rows[0];
      if (
        current.activeCheckoutStatus === 'OPEN' &&
        current.activeCheckoutProvider === input.provider.toUpperCase() &&
        current.activeCheckoutExpiresAt !== null &&
        current.activeCheckoutExpiresAt > input.now
      ) {
        return {
          intentId: current.activeCheckoutIntentId ?? '',
          provider: current.activeCheckoutProvider?.toLowerCase() as DomainPaymentProviderType,
          includeTrial: current.activeCheckoutIncludeTrial,
          plan: current.activeCheckoutPlan?.toLowerCase() as BillingPlanCode,
          interval:
            current.activeCheckoutInterval?.toLowerCase() as BillingInterval,
          existingSessionId: current.activeCheckoutExternalId,
          existingSessionUrl: current.activeCheckoutUrl,
        };
      }

      const intentId = new UniqueEntityId().toString();
      const includeTrial = current.trialUsedAt === null;
      await transaction.organizationBilling.update({
        where: { organizationId: input.organizationId },
        data: {
          activeCheckoutIntentId: intentId,
          activeCheckoutProvider:
            input.provider.toUpperCase() as keyof typeof PrismaPaymentProviderType,
          activeCheckoutExternalId: null,
          activeCheckoutUrl: null,
          activeCheckoutPlan: planToPrisma(input.plan),
          activeCheckoutInterval: intervalToPrisma(input.interval),
          activeCheckoutExpiresAt: input.expiresAt,
          activeCheckoutIncludeTrial: includeTrial,
          activeCheckoutStatus: PrismaCheckoutIntentStatus.OPEN,
        },
      });

      return {
        intentId,
        provider: input.provider,
        includeTrial,
        plan: input.plan,
        interval: input.interval,
        existingSessionId: null,
        existingSessionUrl: null,
      };
    });
  }

  async attachCheckoutSession(
    organizationId: string,
    details: CheckoutSessionDetails,
  ) {
    await this.prisma.organizationBilling.updateMany({
      where: {
        organizationId,
        activeCheckoutIntentId: details.intentId,
      },
      data: {
        activeCheckoutExternalId: details.sessionId,
        activeCheckoutUrl: details.url,
        activeCheckoutExpiresAt: details.expiresAt,
      },
    });
  }

  async markCheckoutCompleted(
    organizationId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
  ) {
    await this.prisma.organizationBilling.update({
      where: { organizationId },
      data: {
        provider: PrismaPaymentProviderType.STRIPE,
        activeCheckoutProvider: null,
        externalCustomerId: stripeCustomerId,
        externalSubscriptionId: stripeSubscriptionId,
        activeCheckoutIntentId: null,
        activeCheckoutExternalId: null,
        activeCheckoutUrl: null,
        activeCheckoutPlan: null,
        activeCheckoutInterval: null,
        activeCheckoutExpiresAt: null,
        activeCheckoutIncludeTrial: false,
        activeCheckoutStatus: PrismaCheckoutIntentStatus.COMPLETED,
      },
    });
  }

  async applySubscriptionSnapshot(snapshot: SubscriptionSnapshot) {
    const current = await this.ensureForOrganization(snapshot.organizationId);

    if (
      current.lastStripeEventCreatedAt !== null &&
      current.lastStripeEventCreatedAt > snapshot.eventCreatedAt
    ) {
      return current;
    }

    const updated = await this.prisma.organizationBilling.update({
      where: { organizationId: snapshot.organizationId },
      data: {
        provider:
          snapshot.provider.toUpperCase() as keyof typeof PrismaPaymentProviderType,
        externalCustomerId: snapshot.stripeCustomerId,
        externalSubscriptionId: snapshot.stripeSubscriptionId,
        contractedPlan: planToPrisma(snapshot.plan),
        billingInterval: intervalToPrisma(snapshot.interval),
        subscriptionStatus: statusToPrisma(snapshot.status),
        trialEndsAt: snapshot.trialEndsAt,
        currentPeriodStart: snapshot.currentPeriodStart,
        currentPeriodEnd: snapshot.currentPeriodEnd,
        cancelAtPeriodEnd: snapshot.cancelAtPeriodEnd,
        pastDueSince: snapshot.pastDueSince,
        gracePeriodEndsAt: snapshot.gracePeriodEndsAt,
        trialUsedAt:
          snapshot.trialEndsAt !== null && current.trialUsedAt === null
            ? snapshot.eventCreatedAt
            : undefined,
        lastProviderEventCreatedAt: snapshot.eventCreatedAt,
      },
    });

    return PrismaOrganizationBillingMapper.toDomain(updated);
  }

  async updateCustomerId(organizationId: string, stripeCustomerId: string) {
    await this.prisma.organizationBilling.update({
      where: { organizationId },
      data: {
        provider: PrismaPaymentProviderType.STRIPE,
        externalCustomerId: stripeCustomerId,
      },
    });
  }
}
