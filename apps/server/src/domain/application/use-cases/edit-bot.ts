import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '../repositories/bot-repository';
import { Bot, type BotPersonality } from '../../enterprise/entities/bot';
import { BotBehavior } from '../../enterprise/entities/value-objects/bot-behavior';

interface EditBotUseCaseRequest {
  orgId: UniqueEntityId;
  botSlug: string;
  name: string;
  description: string | null;
  personality: BotPersonality;
  language: string;
  systemMessage: string | null;
}

type EditBotUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    bot: Bot;
  }
>;

@Injectable()
export class EditBotUseCase {
  constructor(private readonly bots: BotRepository) { }

  async execute({
    orgId,
    botSlug,
    name,
    description,
    personality,
    language,
    systemMessage,
  }: EditBotUseCaseRequest): Promise<EditBotUseCaseResponse> {
    const bot = await this.bots.findBySlugAndOrgId(
      botSlug,
      orgId.toString(),
    );

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    bot.name = name;
    bot.description = description;
    await this.bots.update(bot);

    const details = await this.bots.findDetailsByBotSlugAndOrgId(
      botSlug,
      orgId.toString(),
    );
    if (!details) return left(new ResourceNotFoundError());

    await this.bots.updateBehavior(
      bot.id.toString(),
      BotBehavior.create({
        personality,
        language,
        systemMessage,
        generateStarterQuestionsAfterResponse:
          details.behavior.generateStarterQuestionsAfterResponse,
        model: details.behavior.model,
        temperature: details.behavior.temperature,
        maxTokens: details.behavior.maxTokens,
      }),
    );

    return right({ bot });
  }
}
