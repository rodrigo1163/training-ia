import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { InvalidBotSettingsError } from '../../enterprise/entities/bot';
import { BotRepository } from '../repositories/bot-repository';

@Injectable()
export class EditBotSettingsUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string; maxMessagesPerDay?: number | null; maxUserMessagesPerConversation?: number | null }): Promise<Either<ResourceNotFoundError | InvalidBotSettingsError, null>> {
    const bot = await this.bots.findBySlugAndOrgId(input.botSlug, input.orgId.toString());
    if (!bot) return left(new ResourceNotFoundError());
    const error = bot.updateLimits({
      ...(input.maxMessagesPerDay !== undefined ? { maxMessagesPerDay: input.maxMessagesPerDay } : {}),
      ...(input.maxUserMessagesPerConversation !== undefined ? { maxUserMessagesPerConversation: input.maxUserMessagesPerConversation } : {}),
    });
    if (error) return left(error);
    await this.bots.update(bot);
    return right(null);
  }
}
