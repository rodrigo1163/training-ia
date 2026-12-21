import { BotBehavior, type BotPersonality } from '@/domain/enterprise/entities/value-objects/bot-behavior';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';

type BotBehaviorRow = Prisma.BotBehaviorGetPayload<{}>;

export class PrismaBotBehaviorMapper {
  static toDomain(raw: BotBehaviorRow | null): BotBehavior {
    return BotBehavior.create({
      personality: (raw?.personality ?? 'NEUTRAL') as BotPersonality,
      language: raw?.language ?? 'pt-BR',
      systemMessage: raw?.systemMessage ?? null,
      generateStarterQuestionsAfterResponse:
        raw?.generateStarterQuestionsAfterResponse ?? false,
      model: raw?.model ?? null,
      temperature: raw?.temperature ?? null,
      maxTokens: raw?.maxTokens ?? null,
    });
  }

  static toPrisma(
    botId: string,
    behavior: BotBehavior,
  ): Prisma.BotBehaviorUncheckedCreateInput {
    return {
      botId,
      personality: behavior.personality,
      language: behavior.language,
      systemMessage: behavior.systemMessage,
      generateStarterQuestionsAfterResponse:
        behavior.generateStarterQuestionsAfterResponse,
      model: behavior.model,
      temperature: behavior.temperature,
      maxTokens: behavior.maxTokens,
    };
  }

}
