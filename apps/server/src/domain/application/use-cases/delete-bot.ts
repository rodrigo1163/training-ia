import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '../repositories/bot-repository';

interface DeleteBotUseCaseRequest {
  botSlug: string;
  orgId: UniqueEntityId;
}

type DeleteBotUseCaseResponse = Either<ResourceNotFoundError, null>;

@Injectable()
export class DeleteBotUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute({
    orgId,
    botSlug,
  }: DeleteBotUseCaseRequest): Promise<DeleteBotUseCaseResponse> {
    const bot = await this.bots.findBySlugAndOrgId(botSlug, orgId.toString());

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    await this.bots.delete(bot);

    return right(null);
  }
}
