import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotRepository } from '../repositories/bot-repository';
import { BotColorPalette } from '../../enterprise/entities/value-objects/bot-color-palette';
import type { ChatTheme } from '@training-ia/contracts';

@Injectable()
export class GetBotColorPaletteUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string; theme: ChatTheme }): Promise<Either<ResourceNotFoundError, { palette: BotColorPalette; theme: ChatTheme }>> {
    const bot = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());
    if (!bot) {
      return left(new ResourceNotFoundError());
    }
    return right({ palette: BotColorPalette.create(bot.style.colors[input.theme]), theme: input.theme });
  }
}
