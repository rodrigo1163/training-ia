import { Injectable } from '@nestjs/common';
import { Either, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '../repositories/bot-repository';
import type { Bot } from '../../enterprise/entities/bot';

type Response = Either<never, { bots: Bot[] }>;

@Injectable()
export class FetchBotsUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute({ orgId }: { orgId: UniqueEntityId }): Promise<Response> {
    const bots = await this.bots.findManyByOrgId(orgId.toString());

    return right({
      bots,
    });
  }
}
