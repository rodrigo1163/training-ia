import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BotRepository } from '../repositories/bot-repository';
import { Bot, type BotPersonality } from '../../enterprise/entities/bot';
import type { OrganizationMember } from '../../enterprise/entities/organization-member';
import { BotAlreadyExistsError } from './errors/bot-already-exists-error';
import { QuotaService } from '../billing/quota-service';

export interface CreateBotRequest {
  organizationMember: OrganizationMember;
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
    private readonly quotas?: QuotaService,
  ) { }

  async execute(request: CreateBotRequest): Promise<CreateBotResponse> {
    let effectivePlan;
    if (this.quotas) {
      effectivePlan = await this.quotas.assertCanCreateBot(request.organizationMember.orgId.toString());
    }
    const bot = Bot.create({
      orgId: request.organizationMember.orgId,
      name: request.name.trim(),
      description: request.description?.trim() || null,
      personality: request.personality,
      language: request.language?.trim() || undefined,
      systemMessage: request.systemMessage?.trim() || null,
    });

    const existingBot = await this.bots.findBySlugAndOrgId(
      bot.slug.value,
      request.organizationMember.orgId.toString(),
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
