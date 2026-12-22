import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import {
  BotBehavior,
  type BotBehaviorProps,
} from '../../enterprise/entities/value-objects/bot-behavior';
import { BotRepository } from '../repositories/bot-repository';
import { BotBehaviorRepository } from '../repositories/bot-behavior-repository';
import { DEFAULT_BOT_SYSTEM_PROMPT } from '../ai/chat-prompt-builder';

export type BotBehaviorPatch = Partial<BotBehaviorProps>;

@Injectable()
export class EditBotBehaviorUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly behaviors: BotBehaviorRepository,
  ) {}

  async execute(input: {
    orgId: UniqueEntityId;
    botSlug: string;
    patch: BotBehaviorPatch;
  }): Promise<Either<ResourceNotFoundError, { behavior: BotBehavior }>> {
    const bot = await this.bots.findDetailsByBotSlugAndOrgId(
      input.botSlug,
      input.orgId.toString(),
    );

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const behavior = bot.behavior;

    const { patch } = input;

    if (patch.personality !== undefined) {
      behavior.personality = patch.personality;
    }
    if (patch.language !== undefined) {
      behavior.language = patch.language;
    }
    if (patch.systemMessage !== undefined) {
      const systemMessage = patch.systemMessage?.trim();
      behavior.systemMessage =
        !systemMessage || systemMessage === DEFAULT_BOT_SYSTEM_PROMPT
          ? null
          : systemMessage;
    }
    if (patch.generateStarterQuestionsAfterResponse !== undefined) {
      behavior.generateStarterQuestionsAfterResponse =
        patch.generateStarterQuestionsAfterResponse;
    }
    if (patch.model !== undefined) {
      behavior.model = patch.model;
    }
    if (patch.temperature !== undefined) {
      behavior.temperature = patch.temperature;
    }
    if (patch.maxTokens !== undefined) {
      behavior.maxTokens = patch.maxTokens;
    }

    await this.behaviors.update(bot.botId.toString(), behavior);

    return right({ behavior });
  }
}
