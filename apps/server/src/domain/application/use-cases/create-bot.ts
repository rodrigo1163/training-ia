import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BotRepository } from '../repositories/bot-repository';
import { Bot, type BotPersonality } from '../../enterprise/entities/bot';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotAlreadyExistsError } from './errors/bot-already-exists-error';
import { BotBehavior } from '../../enterprise/entities/value-objects/bot-behavior';

export interface CreateBotRequest {
  orgId: UniqueEntityId;
  name: string;
  description?: string | null;
  personality?: BotPersonality;
  language?: string;
  systemMessage?: string | null;
}

type CreateBotResponse = Either<BotAlreadyExistsError, { bot: Bot }>;

@Injectable()
export class CreateBotUseCase {
  constructor(private readonly bots: BotRepository) { }

  async execute({
    orgId,
    name,
    description,
    personality,
    language,
    systemMessage,
  }: CreateBotRequest): Promise<CreateBotResponse> {
    const bot = Bot.create({
      orgId,
      name: name.trim(),
      description: description?.trim() || null,
    });

    const existingBot = await this.bots.findBySlugAndOrgId(
      bot.slug.value,
      orgId.toString(),
    );

    if (existingBot) {
      return left(new BotAlreadyExistsError());
    }

    await this.bots.create(bot);

    await this.bots.updateBehavior(
      bot.id.toString(),
      BotBehavior.create({
        personality: personality ?? 'NEUTRAL',
        language: language?.trim() || 'pt-BR',
        systemMessage: systemMessage?.trim() || null,
        generateStarterQuestionsAfterResponse: false,
        model: null,
        temperature: null,
        maxTokens: null,
      }),
    );

    return right({ bot });
  }
}
