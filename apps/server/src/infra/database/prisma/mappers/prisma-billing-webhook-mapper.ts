import type { Prisma } from '../../../../../prisma/generated/prisma/client';

export class PrismaBillingWebhookMapper {
  static toPrismaCreate(input: {
    id: string;
    provider: 'STRIPE' | 'MERCADO_PAGO' | 'ASAAS';
    externalEventId: string;
    type: string;
    objectId: string | null;
    status: 'PROCESSING';
    attempts: number;
    receivedAt: Date;
  }): Prisma.BillingWebhookEventUncheckedCreateInput {
    return input;
  }

  static toProcessingUpdate(): Prisma.BillingWebhookEventUncheckedUpdateInput {
    return { status: 'PROCESSING', attempts: { increment: 1 } };
  }

  static toProcessedUpdate(): Prisma.BillingWebhookEventUncheckedUpdateInput {
    return { status: 'PROCESSED', processedAt: new Date(), lastError: null };
  }

  static toFailedUpdate(error: string): Prisma.BillingWebhookEventUncheckedUpdateInput {
    return { status: 'FAILED', lastError: error.slice(0, 5000) };
  }
}
