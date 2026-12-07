import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import {
  PaymentProviderType as PrismaPaymentProviderType,
} from '../../../../../prisma/generated/prisma/enums';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type {
  BillingInterval,
  BillingPlanCode,
} from '@/domain/enterprise/value-objects/billing-plan';
import type { PaymentProviderType as DomainPaymentProviderType } from '@/domain/application/payments/payment-provider';
import {
  OrganizationBillingRepository,
  type CheckoutIntentReservation,
  type CheckoutSessionDetails,
  type SubscriptionSnapshot,
} from '@/domain/application/billing/billing-repository';
import { PrismaService } from '../prisma.service';
import {
  PrismaOrganizationBillingMapper,
  type PrismaCheckoutIntentRow,
} from '../mappers/prisma-organization-billing-mapper';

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
      create: PrismaOrganizationBillingMapper.toPrismaCreate({
        organizationId,
        anchorAt,
      }),
      update: {},
    });

    return PrismaOrganizationBillingMapper.toDomain(created);
  }

  async findByOrganizationId(organizationId: string) {
    const billing = await this.prisma.organizationBilling.findUnique({
      where: { organizationId },
    });

    if (!billing) {
      return null;
    }

    return PrismaOrganizationBillingMapper.toDomain(billing);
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

    if (!billing) {
      return null;
    }

    return PrismaOrganizationBillingMapper.toDomain(billing);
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

    if (!billing) {
      return null;
    }

    return PrismaOrganizationBillingMapper.toDomain(billing);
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
      const rows = await transaction.$queryRaw<PrismaCheckoutIntentRow[]>(Prisma.sql`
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
        return PrismaOrganizationBillingMapper.checkoutIntentToDomain(
          current,
          input.provider,
        );
      }

      const intentId = new UniqueEntityId().toString();
      const includeTrial = current.trialUsedAt === null;
      await transaction.organizationBilling.update({
        where: { organizationId: input.organizationId },
        data: PrismaOrganizationBillingMapper.checkoutIntentToPrismaUpdate({
          intentId,
          provider: input.provider,
          plan: input.plan,
          interval: input.interval,
          expiresAt: input.expiresAt,
          includeTrial,
        }),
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
      data: PrismaOrganizationBillingMapper.attachCheckoutSessionToPrismaUpdate(details),
    });
  }

  async markCheckoutCompleted(
    organizationId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
  ) {
    await this.prisma.organizationBilling.update({
      where: { organizationId },
      data: PrismaOrganizationBillingMapper.checkoutCompletedToPrismaUpdate({
        customerId: stripeCustomerId,
        subscriptionId: stripeSubscriptionId,
      }),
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
      data: PrismaOrganizationBillingMapper.subscriptionToPrismaUpdate(
        snapshot,
        current.trialUsedAt,
      ),
    });

    return PrismaOrganizationBillingMapper.toDomain(updated);
  }

  async updateCustomerId(organizationId: string, stripeCustomerId: string) {
    await this.prisma.organizationBilling.update({
      where: { organizationId },
      data: PrismaOrganizationBillingMapper.customerToPrismaUpdate(stripeCustomerId),
    });
  }
}
