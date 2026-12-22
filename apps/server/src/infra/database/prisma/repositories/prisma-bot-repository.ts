import { Injectable } from '@nestjs/common';
import type { BotRepository } from '../../../../domain/application/repositories/bot-repository';
import type { Bot } from '../../../../domain/enterprise/entities/bot';
import type { BotDetails } from '../../../../domain/enterprise/entities/value-objects/bot-details';
import { PrismaService } from '../prisma.service';
import { PrismaBotMapper } from '../mappers/prisma-bot-mapper';
import type { KnowledgeDescriptionStatus } from '@/domain/application/messaging/contracts/knowledge-description-status';

@Injectable()
export class PrismaBotRepository implements BotRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(bot: Bot): Promise<void> {
    await this.prisma.bot.create({ data: PrismaBotMapper.toPrisma(bot) });
  }

  async update(bot: Bot): Promise<void> {
    await this.prisma.bot.update({
      where: { id: bot.id.toString() },
      data: PrismaBotMapper.toPrismaUpdate(bot),
    });
  }

  async updateKnowledgeDescriptionIfEnabled(
    botId: string,
    description: string | null,
  ): Promise<boolean> {
    const result = await this.prisma.bot.updateMany({
      where: { id: botId, autoUpdateKnowledgeDescription: true },
      data: PrismaBotMapper.toKnowledgeDescriptionUpdate(description),
    });
    return result.count === 1;
  }

  async startKnowledgeDescriptionGeneration(
    botId: string,
    executionId: string,
    updatedAt: Date,
  ): Promise<boolean> {
    const result = await this.prisma.bot.updateMany({
      where: { id: botId, autoUpdateKnowledgeDescription: true },
      data: {
        knowledgeDescriptionStatus: 'PROCESSING',
        knowledgeDescriptionStatusUpdatedAt: updatedAt,
        knowledgeDescriptionExecutionId: executionId,
      },
    });
    return result.count === 1;
  }

  async finishKnowledgeDescriptionGeneration(input: {
    botId: string;
    executionId: string;
    updatedAt: Date;
    status: KnowledgeDescriptionStatus;
    description?: string | null;
  }): Promise<boolean> {
    const result = await this.prisma.bot.updateMany({
      where: {
        id: input.botId,
        knowledgeDescriptionStatus: 'PROCESSING',
        knowledgeDescriptionExecutionId: input.executionId,
        ...(input.status === 'READY'
          ? { autoUpdateKnowledgeDescription: true }
          : {}),
      },
      data: {
        knowledgeDescriptionStatus: input.status,
        knowledgeDescriptionStatusUpdatedAt: input.updatedAt,
        ...(input.status === 'READY'
          ? { description: input.description ?? null }
          : {}),
        knowledgeDescriptionExecutionId: null,
      },
    });
    return result.count === 1;
  }

  async findManyByOrgId(orgId: string): Promise<Bot[]> {
    const bots = await this.prisma.bot.findMany({
      where: { organizationId: orgId },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
    });

    return bots.map(PrismaBotMapper.toDomain);
  }

  private readonly detailsInclude = {
    style: { include: { palettes: true } },
    behavior: true,
    _count: { select: { documents: true } },
  } as const;

  async findManyDetailsByOrgId(orgId: string): Promise<BotDetails[]> {
    const bots = await this.prisma.bot.findMany({
      where: { organizationId: orgId },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      include: this.detailsInclude,
    });

    return bots.map(PrismaBotMapper.toDetails);
  }

  async findById(id: string): Promise<Bot | null> {
    const bot = await this.prisma.bot.findUnique({ where: { id } });
    return bot ? PrismaBotMapper.toDomain(bot) : null;
  }

  async findDetailsById(id: string): Promise<BotDetails | null> {
    const bot = await this.prisma.bot.findUnique({
      where: { id },
      include: this.detailsInclude,
    });
    return bot ? PrismaBotMapper.toDetails(bot) : null;
  }

  async findBySlugAndOrgId(slug: string, orgId: string): Promise<Bot | null> {
    const bot = await this.prisma.bot.findUnique({
      where: { organizationId_slug: { organizationId: orgId, slug } },
    });
    return bot ? PrismaBotMapper.toDomain(bot) : null;
  }

  async findDetailsByBotSlugAndOrgId(
    slug: string,
    orgId: string,
  ): Promise<BotDetails | null> {
    const bot = await this.prisma.bot.findUnique({
      where: { organizationId_slug: { organizationId: orgId, slug } },
      include: this.detailsInclude,
    });
    return bot ? PrismaBotMapper.toDetails(bot) : null;
  }

  async delete(bot: Bot): Promise<void> {
    await this.prisma.bot.deleteMany({
      where: {
        id: bot.id.toString(),
        organizationId: bot.orgId.toString(),
      },
    });
  }
}
