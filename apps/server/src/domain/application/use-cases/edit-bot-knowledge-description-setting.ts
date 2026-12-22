import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotRepository } from '../repositories/bot-repository';

@Injectable()
export class EditBotKnowledgeDescriptionSettingUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: {
    orgId: UniqueEntityId;
    botSlug: string;
    autoUpdateKnowledgeDescription: boolean;
  }): Promise<Either<ResourceNotFoundError, null>> {
    const bot = await this.bots.findBySlugAndOrgId(
      input.botSlug,
      input.orgId.toString(),
    );
    if (!bot) return left(new ResourceNotFoundError());

    bot.autoUpdateKnowledgeDescription = input.autoUpdateKnowledgeDescription;
    await this.bots.update(bot);
    return right(null);
  }
}
