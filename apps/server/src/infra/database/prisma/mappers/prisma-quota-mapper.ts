import type { QuotaPeriod } from '@/domain/application/billing/quota-repository';
import type {
  OrganizationQuotaPeriod as PrismaOrganizationQuotaPeriod,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

export class PrismaQuotaMapper {
  static periodToDomain(raw: PrismaOrganizationQuotaPeriod): QuotaPeriod {
    return {
      id: raw.id,
      organizationId: raw.organizationId,
      periodStart: raw.periodStart,
      periodEnd: raw.periodEnd,
      messagesUsed: raw.messagesUsed,
    };
  }

  static periodToPrismaCreate(input: {
    id: string;
    organizationId: string;
    periodStart: Date;
    periodEnd: Date;
  }): Prisma.OrganizationQuotaPeriodUncheckedCreateInput {
    return input;
  }

  static periodToPrismaUpdate(): Prisma.OrganizationQuotaPeriodUncheckedUpdateInput {
    return {
      messagesUsed: { increment: 1 },
    };
  }

  static reservationToPrismaCreate(input: {
    id: string;
    organizationId: string;
    quantity: number;
    storageKeys: string[];
    expiresAt: Date;
  }): Prisma.SourceQuotaReservationUncheckedCreateInput {
    return input;
  }

  static reservationToPrismaUpdate(status: 'COMMITTED' | 'RELEASED', committedAt?: Date): Prisma.SourceQuotaReservationUncheckedUpdateInput {
    return {
      status,
      committedAt,
    };
  }
}
