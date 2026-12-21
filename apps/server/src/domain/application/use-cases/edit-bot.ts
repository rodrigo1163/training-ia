import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '../repositories/bot-repository';
import { Bot } from '../../enterprise/entities/bot';

interface EditBotUseCaseRequest {
  orgId: UniqueEntityId;
  botSlug: string;
  name: string;
  description: string | null;
}

type EditBotUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    bot: Bot;
  }
>;

@Injectable()
export class EditBotUseCase {
  constructor(private readonly bots: BotRepository) { }

  async execute({
    orgId,
    botSlug,
    name,
    description,
  }: EditBotUseCaseRequest): Promise<EditBotUseCaseResponse> {
    const bot = await this.bots.findBySlugAndOrgId(botSlug, orgId.toString());

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    bot.name = name;
    bot.description = description;

    await this.bots.update(bot);

    return right({ bot });
  }
}
