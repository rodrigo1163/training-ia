import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotBehavior, type BotBehaviorProps } from '../../enterprise/entities/value-objects/bot-behavior';
import { BotRepository } from '../repositories/bot-repository';
import { validateChatGenerationConfig, type InvalidBotGenerationConfigError } from '../ai/chat-generation-config';

export type BotBehaviorPatch = Partial<BotBehaviorProps>;

@Injectable()
export class EditBotBehaviorUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string; patch: BotBehaviorPatch }): Promise<Either<ResourceNotFoundError | InvalidBotGenerationConfigError, { behavior: BotBehavior }>> {
    const details = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());
    if (!details) return left(new ResourceNotFoundError());
    const next = BotBehavior.create({
      personality: details.behavior.personality,
      language: details.behavior.language,
      systemMessage: details.behavior.systemMessage,
      generateStarterQuestionsAfterResponse: details.behavior.generateStarterQuestionsAfterResponse,
      model: details.behavior.model,
      temperature: details.behavior.temperature,
      maxTokens: details.behavior.maxTokens,
      ...input.patch,
    });
    const error = validateChatGenerationConfig(next);
    if (error) return left(error);
    await this.bots.updateBehavior(details.botId.toString(), next);
    return right({ behavior: next });
  }
}
