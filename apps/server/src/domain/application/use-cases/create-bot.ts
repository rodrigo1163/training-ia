import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BotRepository } from '../repositories/bot-repository';
import { Bot, type BotPersonality } from '../../enterprise/entities/bot';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotAlreadyExistsError } from './errors/bot-already-exists-error';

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
  }: CreateBotRequest): Promise<CreateBotResponse> {
    const bot = Bot.create({
      orgId,
      name: name.trim(),
      description: description?.trim() || null,
    });

    const existingBotSlug = await this.bots.findBySlugAndOrgId(
      bot.slug.value,
      orgId.toString(),
    );

    if (existingBotSlug) {
      return left(new BotAlreadyExistsError());
    }

    await this.bots.create(bot);

    return right({ bot });
  }
}
