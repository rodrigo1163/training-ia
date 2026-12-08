import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BotRepository } from '../repositories/bot-repository';
import { Bot, type BotPersonality } from '../../enterprise/entities/bot';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotAlreadyExistsError } from './errors/bot-already-exists-error';
import { QuotaService } from '../billing/quota-service';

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
  constructor(
    private readonly bots: BotRepository,
    private readonly quotas: QuotaService,
  ) {}

  async execute({
    orgId,
    name,
    description,
    personality,
    language,
    systemMessage,
  }: CreateBotRequest): Promise<CreateBotResponse> {
    const effectivePlan = await this.quotas.assertCanCreateBot(
      orgId.toString(),
    );
    const bot = Bot.create({
      orgId,
      name: name.trim(),
      description: description?.trim() || null,
      personality,
      language: language?.trim() || undefined,
      systemMessage: systemMessage?.trim() || null,
    });

    const existingBot = await this.bots.findBySlugAndOrgId(
      bot.slug.value,
      orgId.toString(),
    );

    if (existingBot) {
      return left(new BotAlreadyExistsError());
    }

    if (effectivePlan && this.bots.createWithQuota) {
      await this.bots.createWithQuota(bot, effectivePlan.limits.maxBots);
    } else {
      await this.bots.create(bot);
    }

    return right({ bot });
  }
}
