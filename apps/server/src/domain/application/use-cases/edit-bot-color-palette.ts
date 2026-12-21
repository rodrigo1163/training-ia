import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { ChatColorPalette, ChatTheme } from '@training-ia/contracts';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotRepository } from '../repositories/bot-repository';
import { BotColorPaletteRepository } from '../repositories/bot-color-palette-repository';
import { BotColorPalette } from '../../enterprise/entities/value-objects/bot-color-palette';

@Injectable()
export class EditBotColorPaletteUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly palettes: BotColorPaletteRepository,
  ) { }

  async execute(input: { orgId: UniqueEntityId; botSlug: string; theme: ChatTheme; patch: Partial<ChatColorPalette> }): Promise<Either<ResourceNotFoundError, { palette: BotColorPalette }>> {
    const bot = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const palette = BotColorPalette.create(bot.style.colors[input.theme]);
    const { patch } = input;

    if (patch.chatBackgroundColor !== undefined) {
      palette.chatBackgroundColor = patch.chatBackgroundColor;
    }
    if (patch.headerFooterBackgroundColor !== undefined) {
      palette.headerFooterBackgroundColor = patch.headerFooterBackgroundColor;
    }
    if (patch.footerBackgroundColor !== undefined) {
      palette.footerBackgroundColor = patch.footerBackgroundColor;
    }
    if (patch.inputBackgroundColor !== undefined) {
      palette.inputBackgroundColor = patch.inputBackgroundColor;
    }
    if (patch.inputTextColor !== undefined) {
      palette.inputTextColor = patch.inputTextColor;
    }
    if (patch.starterQuestionsTextColor !== undefined) {
      palette.starterQuestionsTextColor = patch.starterQuestionsTextColor;
    }
    if (patch.assistantMessageBackgroundColor !== undefined) {
      palette.assistantMessageBackgroundColor =
        patch.assistantMessageBackgroundColor;
    }
    if (patch.assistantMessageTextColor !== undefined) {
      palette.assistantMessageTextColor = patch.assistantMessageTextColor;
    }
    if (patch.userMessageBackgroundColor !== undefined) {
      palette.userMessageBackgroundColor = patch.userMessageBackgroundColor;
    }
    if (patch.userMessageTextColor !== undefined) {
      palette.userMessageTextColor = patch.userMessageTextColor;
    }
    if (patch.launcherBackgroundColor !== undefined) {
      palette.launcherBackgroundColor = patch.launcherBackgroundColor;
    }
    if (patch.chatBorderColor !== undefined) {
      palette.chatBorderColor = patch.chatBorderColor;
    }

    await this.palettes.update(bot.botId.toString(), input.theme, palette);
    return right({ palette });
  }
}
