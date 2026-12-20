import { Injectable } from '@nestjs/common';
import type { BotRepository } from '../../../../domain/application/repositories/bot-repository';
import type { Bot } from '../../../../domain/enterprise/entities/bot';
import { BotBehavior } from '../../../../domain/enterprise/entities/value-objects/bot-behavior';
import type { BotDetails } from '../../../../domain/enterprise/entities/value-objects/bot-details';
import { BotStyle } from '../../../../domain/enterprise/entities/value-objects/bot-style';
import { PrismaService } from '../prisma.service';
import { PrismaBotMapper } from '../mappers/prisma-bot-mapper';

@Injectable()
export class PrismaBotRepository implements BotRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(bot: Bot): Promise<void> {
    const style = BotStyle.createDefault();
    const behavior = BotBehavior.createDefault();

    await this.prisma.$transaction(async (tx) => {
      await tx.bot.create({ data: PrismaBotMapper.toPrisma(bot) });
      await tx.botStyle.create({
        data: PrismaBotMapper.styleToPrisma(bot.id.toString(), style),
      });
      await tx.botBehavior.create({
        data: PrismaBotMapper.behaviorToPrisma(bot.id.toString(), behavior),
      });
      await tx.botColorPalette.createMany({
        data: PrismaBotMapper.palettesToPrisma(bot.id.toString(), style),
      });
    });
  }

  async update(bot: Bot): Promise<void> {
    await this.prisma.bot.update({
      where: { id: bot.id.toString() },
      data: PrismaBotMapper.toPrismaUpdate(bot),
    });
  }

  async updateStyle(botId: string, style: BotStyle): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.botStyle.upsert({
        where: { botId },
        create: PrismaBotMapper.styleToPrisma(botId, style),
        update: PrismaBotMapper.styleToPrisma(botId, style),
      });

      for (const palette of PrismaBotMapper.palettesToPrisma(botId, style)) {
        await tx.botColorPalette.upsert({
          where: {
            botId_theme: { botId: palette.botId, theme: palette.theme },
          },
          create: palette,
          update: palette,
        });
      }
    });
  }

  async updateBehavior(botId: string, behavior: BotBehavior): Promise<void> {
    await this.prisma.botBehavior.upsert({
      where: { botId },
      create: PrismaBotMapper.behaviorToPrisma(botId, behavior),
      update: PrismaBotMapper.behaviorToPrisma(botId, behavior),
    });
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
