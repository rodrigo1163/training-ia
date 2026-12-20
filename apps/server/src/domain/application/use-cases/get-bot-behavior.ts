import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { BotBehavior } from '../../enterprise/entities/value-objects/bot-behavior';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotRepository } from '../repositories/bot-repository';

@Injectable()
export class GetBotBehaviorUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string }): Promise<Either<ResourceNotFoundError, { behavior: BotBehavior }>> {
    const bot = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());
    return bot ? right({ behavior: bot.behavior }) : left(new ResourceNotFoundError());
  }
}
