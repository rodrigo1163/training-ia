import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  GeneratedStarterQuestion,
} from '@/domain/enterprise/entities/generated-starter-question';
import type {
  BotGeneratedStarterQuestion as PrismaGeneratedStarterQuestion,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

export class PrismaGeneratedStarterQuestionMapper {
  static toDomain(raw: PrismaGeneratedStarterQuestion) {
    return GeneratedStarterQuestion.create(
      {
        botId: new UniqueEntityId(raw.botId),
        idempotencyKey: raw.idempotencyKey,
        originalText: raw.originalText,
        normalizedText: raw.normalizedText,
        status: raw.status,
        createdAt: raw.createdAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrismaCreate(input: {
    id: string;
    botId: string;
    idempotencyKey: string;
    originalText: string;
    normalizedText: string;
  }): Prisma.BotGeneratedStarterQuestionUncheckedCreateInput {
    return input;
  }

  static toPrismaUpdate(status: 'AVAILABLE' | 'USED'): Prisma.BotGeneratedStarterQuestionUncheckedUpdateInput {
    return { status };
  }
}
