import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  GeneratedStarterQuestion,
  type GeneratedStarterQuestionProps,
} from '../../src/domain/enterprise/entities/generated-starter-question';
import { PrismaGeneratedStarterQuestionMapper } from '../../src/infra/database/prisma/mappers/prisma-generated-starter-question-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

export function makeGeneratedStarterQuestion(
  override: Partial<GeneratedStarterQuestionProps> = {},
  id?: UniqueEntityId,
) {
  return GeneratedStarterQuestion.create(
    {
      botId: new UniqueEntityId(),
      idempotencyKey: randomUUID(),
      originalText: 'Pergunta de teste',
      normalizedText: 'pergunta de teste',
      status: 'AVAILABLE',
      ...override,
    },
    id,
  );
}

@Injectable()
export class GeneratedStarterQuestionFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaGeneratedStarterQuestion(
    data: Partial<GeneratedStarterQuestionProps> = {},
    id?: UniqueEntityId,
  ): Promise<GeneratedStarterQuestion> {
    const question = makeGeneratedStarterQuestion(data, id);

    await this.prisma.botGeneratedStarterQuestion.create({
      data: PrismaGeneratedStarterQuestionMapper.toPrismaCreate({
        id: question.id.toString(),
        botId: question.botId.toString(),
        idempotencyKey: question.idempotencyKey,
        originalText: question.originalText,
        normalizedText: question.normalizedText,
      }),
    });

    return question;
  }
}
