import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { BotStyle } from '../../enterprise/entities/value-objects/bot-style';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotRepository } from '../repositories/bot-repository';

@Injectable()
export class GetBotStyleUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string }): Promise<Either<ResourceNotFoundError, { style: BotStyle }>> {
    const bot = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());
    return bot ? right({ style: bot.style }) : left(new ResourceNotFoundError());
  }
}
