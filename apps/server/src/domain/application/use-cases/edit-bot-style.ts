import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotStyle, type BotStyleProps, type InvalidBotStyleError } from '../../enterprise/entities/value-objects/bot-style';
import { BotRepository } from '../repositories/bot-repository';
import type { ChatColorPalette } from '@training-ia/contracts';

export type BotStylePatch = Omit<Partial<BotStyleProps>, 'colors'> & {
  colors?: {
    light?: Partial<ChatColorPalette>;
    dark?: Partial<ChatColorPalette>;
  };
};

@Injectable()
export class EditBotStyleUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string; patch: BotStylePatch }): Promise<Either<ResourceNotFoundError | InvalidBotStyleError, { style: BotStyle }>> {
    const details = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());
    if (!details) return left(new ResourceNotFoundError());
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
    if (error) return left(error);
    await this.bots.updateStyle(details.botId.toString(), style);
    return right({ style });
  }
}
