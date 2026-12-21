import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  Bot,
  type BotCreateProps,
} from '../../src/domain/enterprise/entities/bot';
import { BotBehavior } from '../../src/domain/enterprise/entities/value-objects/bot-behavior';
import {
  BotStyle,
  type BotStyleProps,
} from '../../src/domain/enterprise/entities/value-objects/bot-style';
import type { BotBehaviorProps } from '../../src/domain/enterprise/entities/value-objects/bot-behavior';
import { PrismaBotBehaviorMapper } from '../../src/infra/database/prisma/mappers/prisma-bot-behavior-mapper';
import { PrismaBotColorPaletteMapper } from '../../src/infra/database/prisma/mappers/prisma-bot-color-palette-mapper';
import { PrismaBotMapper } from '../../src/infra/database/prisma/mappers/prisma-bot-mapper';
import { PrismaBotStyleMapper } from '../../src/infra/database/prisma/mappers/prisma-bot-style-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

export function makeBot(
  override: Partial<BotCreateProps> = {},
  id?: UniqueEntityId,
) {
  const suffix = randomUUID();

  return Bot.create(
    {
      orgId: new UniqueEntityId(),
      name: `Bot ${suffix}`,
      ...override,
    },
    id,
  );
}

type BotFactoryData = Partial<BotCreateProps> & {
  style?: Partial<BotStyleProps>;
  behavior?: Partial<BotBehaviorProps>;
};

@Injectable()
export class BotFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaBot(
    data: BotFactoryData = {},
    id?: UniqueEntityId,
  ): Promise<Bot> {
    const { style: styleData, behavior: behaviorData, ...botData } = data;
    const bot = makeBot(botData, id);
    const defaultStyle = BotStyle.createDefault();
    const style = BotStyle.create({
      ...defaultStyle.toContract(),
      ...styleData,
    });
    const defaultBehavior = BotBehavior.createDefault();
    const behavior = BotBehavior.create({
      personality: behaviorData?.personality ?? defaultBehavior.personality,
      language: behaviorData?.language ?? defaultBehavior.language,
      systemMessage:
        behaviorData?.systemMessage ?? defaultBehavior.systemMessage,
      generateStarterQuestionsAfterResponse:
        behaviorData?.generateStarterQuestionsAfterResponse ??
        defaultBehavior.generateStarterQuestionsAfterResponse,
      model: behaviorData?.model ?? defaultBehavior.model,
      temperature: behaviorData?.temperature ?? defaultBehavior.temperature,
      maxTokens: behaviorData?.maxTokens ?? defaultBehavior.maxTokens,
    });

    await this.prisma.$transaction(async (tx) => {
      await tx.bot.create({ data: PrismaBotMapper.toPrisma(bot) });
      await tx.botStyle.create({
        data: PrismaBotStyleMapper.toPrisma(bot.id.toString(), style),
      });
      await tx.botBehavior.create({
        data: PrismaBotBehaviorMapper.toPrisma(bot.id.toString(), behavior),
      });
      await tx.botColorPalette.createMany({
        data: PrismaBotColorPaletteMapper.palettesToPrisma(
          bot.id.toString(),
          style,
        ),
      });
    });

    return bot;
  }
}
