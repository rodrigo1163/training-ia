import type { QuotaPeriod } from '@/domain/application/billing/quota-repository';
import type {
  OrganizationQuotaPeriod as PrismaOrganizationQuotaPeriod,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

export class PrismaQuotaMapper {
  static periodToDomain(raw: PrismaOrganizationQuotaPeriod): QuotaPeriod {
    return {
      id: raw.id,
      orgId: raw.organizationId,
      periodStart: raw.periodStart,
      periodEnd: raw.periodEnd,
      messagesUsed: raw.messagesUsed,
    };
  }

  static periodToPrismaCreate(input: {
    id: string;
    orgId: string;
    periodStart: Date;
    periodEnd: Date;
  }): Prisma.OrganizationQuotaPeriodUncheckedCreateInput {
    return {
      id: input.id,
      organizationId: input.orgId,
      periodStart: input.periodStart,
      periodEnd: input.periodEnd,
    };
  }

  static periodToPrismaUpdate(): Prisma.OrganizationQuotaPeriodUncheckedUpdateInput {
    return {
      messagesUsed: { increment: 1 },
    };
  }

  static reservationToPrismaCreate(input: {
    id: string;
    orgId: string;
    quantity: number;
    storageKeys: string[];
    expiresAt: Date;
  }): Prisma.SourceQuotaReservationUncheckedCreateInput {
    return {
      id: input.id,
      organizationId: input.orgId,
      quantity: input.quantity,
      storageKeys: input.storageKeys,
      expiresAt: input.expiresAt,
    };
  }

  static reservationToPrismaUpdate(
    status: 'COMMITTED' | 'RELEASED',
    committedAt?: Date,
  ): Prisma.SourceQuotaReservationUncheckedUpdateInput {
    return {
      status,
      committedAt,
    };
  }
}
