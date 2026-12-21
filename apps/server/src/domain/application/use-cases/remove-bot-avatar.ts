import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { Bot } from '../../enterprise/entities/bot';
import { BotRepository } from '../repositories/bot-repository';
import { Uploader } from '../storage/uploader';

type RemoveBotAvatarResponse = Either<ResourceNotFoundError, { bot: Bot }>;

@Injectable()
export class RemoveBotAvatarUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly uploader: Uploader,
  ) {}

  async execute({
    orgId,
    botSlug,
  }: {
    orgId: UniqueEntityId;
    botSlug: string;
  }): Promise<RemoveBotAvatarResponse> {
    const bot = await this.bots.findBySlugAndOrgId(botSlug, orgId.toString());
    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const previousStorageKey = bot.avatarStorageKey;
    bot.avatarUrl = null;
    bot.avatarStorageKey = null;

    await this.bots.update(bot);

    if (previousStorageKey) {
      await this.uploader.deleteObject({ key: previousStorageKey });
    }

    return right({ bot });
  }
}
