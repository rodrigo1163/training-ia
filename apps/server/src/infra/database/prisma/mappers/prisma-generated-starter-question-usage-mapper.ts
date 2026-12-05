import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { GeneratedStarterQuestionUsage } from '@/domain/enterprise/entities/generated-starter-question-usage';
import type {
  BotGeneratedStarterQuestionUsage as PrismaGeneratedStarterQuestionUsage,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

export class PrismaGeneratedStarterQuestionUsageMapper {
  static toDomain(raw: PrismaGeneratedStarterQuestionUsage) {
    return GeneratedStarterQuestionUsage.create(
      {
        generatedStarterQuestionId: new UniqueEntityId(
          raw.generatedStarterQuestionId,
        ),
        conversationId: new UniqueEntityId(raw.conversationId),
        shownAt: raw.shownAt,
        clickedAt: raw.clickedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrismaCreate(input: {
    id: string;
    generatedStarterQuestionId: string;
    conversationId: string;
    shownAt?: Date;
    clickedAt?: Date;
  }): Prisma.BotGeneratedStarterQuestionUsageUncheckedCreateInput {
    return input;
  }

  static toPrismaUpdate(input: {
    clickedAt?: Date;
  }): Prisma.BotGeneratedStarterQuestionUsageUncheckedUpdateInput {
    return input;
  }
}
