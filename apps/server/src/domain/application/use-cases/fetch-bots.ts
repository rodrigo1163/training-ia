import { Injectable } from '@nestjs/common';
import { Either, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '../repositories/bot-repository';
import type { BotDetails } from '../../enterprise/entities/value-objects/bot-details';

type Response = Either<never, { bots: BotDetails[] }>;

@Injectable()
export class FetchBotsUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute({ orgId }: { orgId: UniqueEntityId }): Promise<Response> {
    const bots = await this.bots.findManyDetailsByOrgId(orgId.toString());

    return right({
      bots,
    });
  }
}
