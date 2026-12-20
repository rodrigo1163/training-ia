import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { BotDetails } from '../../enterprise/entities/value-objects/bot-details';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '../repositories/bot-repository';

type Response = Either<ResourceNotFoundError, { bot: BotDetails }>;

@Injectable()
export class GetBotUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute({
    orgId,
    botSlug,
  }: {
    orgId: UniqueEntityId;
    botSlug: string;
  }): Promise<Response> {
    const bot = await this.bots.findDetailsByBotSlugAndOrgId(botSlug, orgId.toString());
    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    return right({ bot });
  }
}
