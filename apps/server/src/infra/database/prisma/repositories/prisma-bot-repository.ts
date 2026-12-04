import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import type { BotRepository } from '../../../../domain/application/repositories/bot-repository';
import type { Bot } from '../../../../domain/enterprise/entities/bot';
import { PrismaService } from '../prisma.service';
import { PrismaBotMapper } from '../mappers/prisma-bot-mapper';
import { BillingQuotaExceededError } from '@/domain/application/billing/quota-service';

@Injectable()
export class PrismaBotRepository implements BotRepository {
  constructor(private readonly prisma: PrismaService) { }

  async create(bot: Bot): Promise<void> {
    const data = PrismaBotMapper.toPrisma(bot);

    await this.prisma.bot.create({ data });
  }

  async createWithQuota(bot: Bot, maxBots: number): Promise<void> {
    const data = PrismaBotMapper.toPrisma(bot);
    await this.prisma.$transaction(async (transaction) => {
      await transaction.$queryRaw(Prisma.sql`
        SELECT "id" FROM "organization_billing"
        WHERE "organizationId" = ${bot.orgId.toString()}
        FOR UPDATE
      `);
      const count = await transaction.bot.count({
        where: { organizationId: bot.orgId.toString() },
      });
      if (count >= maxBots) {
        throw new BillingQuotaExceededError('bots', maxBots, count);
      }
      await transaction.bot.create({ data });
    });
  }

  async update(bot: Bot): Promise<void> {
    await this.prisma.bot.update({
      where: { id: bot.id.toString() },
      data: PrismaBotMapper.toPrismaUpdate(bot),
    });
  }

  async findManyByOrgId(orgId: string): Promise<Bot[]> {
    const bots = await this.prisma.bot.findMany({
      where: { organizationId: orgId },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      include: { _count: { select: { documents: true } } },
    });

    return bots.map(PrismaBotMapper.toDomain);
  }

  async findById(id: string): Promise<Bot | null> {
    const bot = await this.prisma.bot.findUnique({
      where: { id },
      include: { _count: { select: { documents: true } } },
    });

    if (!bot) {
      return null;
    }

    return PrismaBotMapper.toDomain(bot);
  }

  async findBySlugAndOrgId(slug: string, orgId: string): Promise<Bot | null> {
    const bot = await this.prisma.bot.findUnique({
      where: { organizationId_slug: { organizationId: orgId, slug } },
      include: { _count: { select: { documents: true } } },
    });

    if (!bot) {
      return null;
    }

    return PrismaBotMapper.toDomain(bot);
  }

  async deleteIfEmpty(bot: Bot): Promise<boolean> {
    const result = await this.prisma.bot.deleteMany({
      where: {
        id: bot.id.toString(),
        organizationId: bot.orgId.toString(),
        documents: { none: {} },
      },
    });

    return result.count === 1;
  }
}
