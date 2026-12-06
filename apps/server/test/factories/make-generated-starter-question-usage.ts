import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  GeneratedStarterQuestionUsage,
  type GeneratedStarterQuestionUsageProps,
} from '../../src/domain/enterprise/entities/generated-starter-question-usage';
import { PrismaGeneratedStarterQuestionUsageMapper } from '../../src/infra/database/prisma/mappers/prisma-generated-starter-question-usage-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

export function makeGeneratedStarterQuestionUsage(
  override: Partial<GeneratedStarterQuestionUsageProps> = {},
  id?: UniqueEntityId,
) {
  return GeneratedStarterQuestionUsage.create(
    {
      generatedStarterQuestionId: new UniqueEntityId(),
      conversationId: new UniqueEntityId(),
      shownAt: new Date(),
      clickedAt: null,
      ...override,
    },
    id ?? new UniqueEntityId(randomUUID()),
  );
}

@Injectable()
export class GeneratedStarterQuestionUsageFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaGeneratedStarterQuestionUsage(
    data: Partial<GeneratedStarterQuestionUsageProps> = {},
    id?: UniqueEntityId,
  ): Promise<GeneratedStarterQuestionUsage> {
    const usage = makeGeneratedStarterQuestionUsage(data, id);

    await this.prisma.botGeneratedStarterQuestionUsage.create({
      data: PrismaGeneratedStarterQuestionUsageMapper.toPrismaCreate({
        id: usage.id.toString(),
        generatedStarterQuestionId: usage.generatedStarterQuestionId.toString(),
        conversationId: usage.conversationId.toString(),
        shownAt: usage.shownAt,
        clickedAt: usage.clickedAt ?? undefined,
      }),
    });

    return usage;
  }
}
