import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { QuotaRepository, type QuotaPeriod } from '@/domain/application/billing/quota-repository';
import { PrismaService } from '../prisma.service';
import { BillingQuotaExceededError } from '@/domain/application/billing/quota-service';
import { PrismaQuotaMapper } from '../mappers/prisma-quota-mapper';

const monthEnd = (start: Date, anchorDay: number) => {
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth() + 1;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const day = Math.min(anchorDay, lastDay);

  return new Date(
    Date.UTC(
      year,
      month,
      day,
      start.getUTCHours(),
      start.getUTCMinutes(),
      start.getUTCSeconds(),
      start.getUTCMilliseconds(),
    ),
  );
};

@Injectable()
export class PrismaQuotaRepository extends QuotaRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async getCurrentMessagePeriod(organizationId: string, now: Date) {
    return this.prisma.$transaction((transaction) =>
      this.ensureCurrentPeriod(transaction, organizationId, now),
    );
  }

  async reserveMessage(
    organizationId: string,
    now: Date,
    limit: number,
    _clientMessageId: string,
  ) {
    return this.prisma.$transaction(async (transaction) => {
      const period = await this.ensureCurrentPeriod(transaction, organizationId, now);
      const result = await transaction.organizationQuotaPeriod.updateMany({
        where: {
          id: period.id,
          messagesUsed: { lt: limit },
        },
        data: PrismaQuotaMapper.periodToPrismaUpdate(),
      });

      if (result.count === 0) {
        throw new Error('BILLING_MESSAGE_QUOTA_EXCEEDED');
      }

      return {
        ...period,
        messagesUsed: period.messagesUsed + 1,
      };
    });
  }

  async countBots(organizationId: string) {
    return this.prisma.bot.count({ where: { organizationId } });
  }

  async countSources(organizationId: string) {
    return this.prisma.document.count({
      where: { bot: { organizationId } },
    });
  }

  async countReservedSources(organizationId: string) {
    const result = await this.prisma.sourceQuotaReservation.aggregate({
      where: { organizationId, status: 'RESERVED' },
      _sum: { quantity: true },
    });

    return result._sum.quantity ?? 0;
  }

  async reserveSources(input: {
    organizationId: string;
    quantity: number;
    limit: number;
    storageKeys: string[];
    expiresAt: Date;
  }) {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw(Prisma.sql`
        SELECT "id" FROM "organization_billing"
        WHERE "organizationId" = ${input.organizationId}
        FOR UPDATE
      `);

      const [sources, reservations] = await Promise.all([
        transaction.document.count({
          where: { bot: { organizationId: input.organizationId } },
        }),
        transaction.sourceQuotaReservation.aggregate({
          where: { organizationId: input.organizationId, status: 'RESERVED' },
          _sum: { quantity: true },
        }),
      ]);
      const reserved = reservations._sum.quantity ?? 0;
      if (sources + reserved + input.quantity > input.limit) {
        throw new BillingQuotaExceededError('sources', input.limit, sources + reserved);
      }

      const reservation = await transaction.sourceQuotaReservation.create({
        data: PrismaQuotaMapper.reservationToPrismaCreate({
          id: new UniqueEntityId().toString(),
          organizationId: input.organizationId,
          quantity: input.quantity,
          storageKeys: input.storageKeys,
          expiresAt: input.expiresAt,
        }),
      });

      return reservation.id;
    });
  }

  async commitSourceReservation(reservationId: string, organizationId: string) {
    await this.prisma.sourceQuotaReservation.updateMany({
      where: { id: reservationId, organizationId, status: 'RESERVED' },
      data: PrismaQuotaMapper.reservationToPrismaUpdate('COMMITTED', new Date()),
    });
  }

  async releaseSourceReservation(reservationId: string, organizationId: string) {
    await this.prisma.sourceQuotaReservation.updateMany({
      where: { id: reservationId, organizationId, status: 'RESERVED' },
      data: PrismaQuotaMapper.reservationToPrismaUpdate('RELEASED'),
    });
  }

  async releaseExpiredSourceReservations(now: Date) {
    await this.prisma.sourceQuotaReservation.updateMany({
      where: { status: 'RESERVED', expiresAt: { lt: now } },
      data: PrismaQuotaMapper.reservationToPrismaUpdate('RELEASED'),
    });
  }

  private async ensureCurrentPeriod(
    transaction: Prisma.TransactionClient,
    organizationId: string,
    now: Date,
  ): Promise<QuotaPeriod> {
    const billing = await transaction.organizationBilling.findUnique({
      where: { organizationId },
    });

    if (!billing) {
      throw new Error('BILLING_STATE_NOT_FOUND');
    }

    let period = await transaction.organizationQuotaPeriod.findFirst({
      where: { organizationId },
      orderBy: { periodEnd: 'desc' },
    });

    let start = period?.periodStart ?? billing.quotaAnchorAt;
    let end = period?.periodEnd ?? monthEnd(start, billing.quotaAnchorDay);

    while (now >= end) {
      start = end;
      end = monthEnd(start, billing.quotaAnchorDay);
      period = await transaction.organizationQuotaPeriod.upsert({
        where: {
          organizationId_periodStart_periodEnd: {
            organizationId,
            periodStart: start,
            periodEnd: end,
          },
        },
        create: PrismaQuotaMapper.periodToPrismaCreate({
          id: new UniqueEntityId().toString(),
          organizationId,
          periodStart: start,
          periodEnd: end,
        }),
        update: {},
      });
    }

    if (!period) {
      period = await transaction.organizationQuotaPeriod.upsert({
        where: {
          organizationId_periodStart_periodEnd: {
            organizationId,
            periodStart: start,
            periodEnd: end,
          },
        },
        create: PrismaQuotaMapper.periodToPrismaCreate({
          id: new UniqueEntityId().toString(),
          organizationId,
          periodStart: start,
          periodEnd: end,
        }),
        update: {},
      });
    }

    return PrismaQuotaMapper.periodToDomain(period);
  }
}
