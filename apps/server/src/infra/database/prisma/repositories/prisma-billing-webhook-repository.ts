import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BillingWebhookRepository } from '@/domain/application/billing/webhook-repository';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaBillingWebhookRepository extends BillingWebhookRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async register(input: {
    eventId: string;
    type: string;
    objectId: string | null;
    receivedAt: Date;
  }) {
    const existing = await this.prisma.billingWebhookEvent.findUnique({
      where: { stripeEventId: input.eventId },
    });

    if (existing?.status === 'PROCESSED') return 'processed' as const;
    if (existing) {
      await this.prisma.billingWebhookEvent.update({
        where: { stripeEventId: input.eventId },
        data: { status: 'PROCESSING', attempts: { increment: 1 } },
      });
      return 'retry' as const;
    }

    try {
      await this.prisma.billingWebhookEvent.create({
        data: {
          id: new UniqueEntityId().toString(),
          stripeEventId: input.eventId,
          type: input.type,
          objectId: input.objectId,
          status: 'PROCESSING',
          attempts: 1,
          receivedAt: input.receivedAt,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const concurrent = await this.prisma.billingWebhookEvent.findUniqueOrThrow({
          where: { stripeEventId: input.eventId },
        });
        return concurrent.status === 'PROCESSED' ? 'processed' as const : 'retry' as const;
      }
      throw error;
    }

    return 'new' as const;
  }

  async markProcessed(eventId: string) {
    await this.prisma.billingWebhookEvent.update({
      where: { stripeEventId: eventId },
      data: { status: 'PROCESSED', processedAt: new Date(), lastError: null },
    });
  }

  async markFailed(eventId: string, error: string) {
    await this.prisma.billingWebhookEvent.update({
      where: { stripeEventId: eventId },
      data: { status: 'FAILED', lastError: error.slice(0, 5000) },
    });
  }
}
