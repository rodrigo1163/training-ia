import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import { PaymentProviderType } from '../../../../../prisma/generated/prisma/enums';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BillingWebhookRepository } from '@/domain/application/billing/webhook-repository';
import type { PaymentProviderType as DomainPaymentProviderType } from '@/domain/application/payments/payment-provider';
import { PrismaService } from '../prisma.service';
import { PrismaBillingWebhookMapper } from '../mappers/prisma-billing-webhook-mapper';

@Injectable()
export class PrismaBillingWebhookRepository extends BillingWebhookRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async register(input: {
    provider: DomainPaymentProviderType;
    eventId: string;
    type: string;
    objectId: string | null;
    receivedAt: Date;
  }) {
    const provider =
      input.provider.toUpperCase() as keyof typeof PaymentProviderType;
    const uniqueWhere = {
      provider_externalEventId: {
        provider: PaymentProviderType[provider],
        externalEventId: input.eventId,
      },
    };
    const existing = await this.prisma.billingWebhookEvent.findUnique({
      where: uniqueWhere,
    });

    if (existing?.status === 'PROCESSED') return 'processed' as const;
    if (existing) {
      await this.prisma.billingWebhookEvent.update({
        where: uniqueWhere,
        data: PrismaBillingWebhookMapper.toProcessingUpdate(),
      });
      return 'retry' as const;
    }

    try {
      await this.prisma.billingWebhookEvent.create({
        data: PrismaBillingWebhookMapper.toPrismaCreate({
          id: new UniqueEntityId().toString(),
          provider: PaymentProviderType[provider],
          externalEventId: input.eventId,
          type: input.type,
          objectId: input.objectId,
          status: 'PROCESSING',
          attempts: 1,
          receivedAt: input.receivedAt,
        }),
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const concurrent =
          await this.prisma.billingWebhookEvent.findUniqueOrThrow({
            where: uniqueWhere,
          });
        return concurrent.status === 'PROCESSED'
          ? ('processed' as const)
          : ('retry' as const);
      }
      throw error;
    }

    return 'new' as const;
  }

  async markProcessed(
    provider: DomainPaymentProviderType,
    eventId: string,
  ) {
    await this.prisma.billingWebhookEvent.update({
      where: {
        provider_externalEventId: {
          provider: provider.toUpperCase() as keyof typeof PaymentProviderType,
          externalEventId: eventId,
        },
      },
      data: PrismaBillingWebhookMapper.toProcessedUpdate(),
    });
  }

  async markFailed(
    provider: DomainPaymentProviderType,
    eventId: string,
    error: string,
  ) {
    await this.prisma.billingWebhookEvent.update({
      where: {
        provider_externalEventId: {
          provider: provider.toUpperCase() as keyof typeof PaymentProviderType,
          externalEventId: eventId,
        },
      },
      data: PrismaBillingWebhookMapper.toFailedUpdate(error),
    });
  }
}
