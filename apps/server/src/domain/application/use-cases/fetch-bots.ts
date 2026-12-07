import { Injectable } from '@nestjs/common';
import { Either, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '../repositories/bot-repository';
import type { Bot } from '../../enterprise/entities/bot';

type Response = Either<never, { bots: Bot[] }>;

@Injectable()
export class FetchBotsUseCase {
  constructor(
    private readonly bots: BotRepository,
  ) { }

  async execute(input: {
    orgId: UniqueEntityId;
  }): Promise<Response> {
    return right({
      bots: await this.bots.findManyByOrgId(
        input.orgId.toString(),
      ),
    });
  }
}
