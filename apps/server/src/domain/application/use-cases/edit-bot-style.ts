import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { chatThemes } from '@training-ia/contracts';
import { BotStyle, type BotStyleProps, type InvalidBotStyleError } from '../../enterprise/entities/value-objects/bot-style';
import { BotRepository } from '../repositories/bot-repository';
import { BotColorPaletteRepository } from '../repositories/bot-color-palette-repository';
import { BotStyleRepository } from '../repositories/bot-style-repository';
import { BotColorPalette } from '../../enterprise/entities/value-objects/bot-color-palette';
import type { ChatColorPalette } from '@training-ia/contracts';

export type BotStylePatch = Omit<Partial<BotStyleProps>, 'colors'> & {
  colors?: {
    light?: Partial<ChatColorPalette>;
    dark?: Partial<ChatColorPalette>;
  };
};

@Injectable()
export class EditBotStyleUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly styles: BotStyleRepository,
    private readonly palettes: BotColorPaletteRepository,
  ) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string; patch: BotStylePatch }): Promise<Either<ResourceNotFoundError | InvalidBotStyleError, { style: BotStyle }>> {
    const details = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());
    if (!details) {
      return left(new ResourceNotFoundError());
    }
    const current = {
      ...details.style.toContract(),
      inputPlaceholder: details.style.inputPlaceholder,
      submitButtonText: details.style.submitButtonText,
      showMessageTimestamps: details.style.showMessageTimestamps,
      starterQuestions: details.style.starterQuestions,
      initialMessage: details.style.initialMessage,
      headerStatusText: details.style.headerStatusText,
    } satisfies BotStyleProps;
    const { colors: colorPatch, ...stylePatch } = input.patch;
    const style = BotStyle.create({
      ...current,
      ...stylePatch,
      colors: {
        light: { ...current.colors.light, ...colorPatch?.light },
        dark: { ...current.colors.dark, ...colorPatch?.dark },
      },
    });
    const error = style.error;
    if (error) {
      return left(error);
    }
    await this.styles.update(details.botId.toString(), style);
    for (const theme of chatThemes) {
      await this.palettes.update(
        details.botId.toString(),
        theme,
        BotColorPalette.create(style.colors[theme]),
      );
    }
    return right({ style });
  }
}
