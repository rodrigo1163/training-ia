import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { ChatColorPalette, ChatTheme } from '@training-ia/contracts';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotRepository } from '../repositories/bot-repository';
import { BotStyle, type InvalidBotStyleError } from '../../enterprise/entities/value-objects/bot-style';
import { BotColorPalette } from '../../enterprise/entities/value-objects/bot-color-palette';

@Injectable()
export class EditBotColorPaletteUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute(input: { orgId: UniqueEntityId; botSlug: string; theme: ChatTheme; patch: Partial<ChatColorPalette> }): Promise<Either<ResourceNotFoundError | InvalidBotStyleError, { palette: BotColorPalette }>> {
    const details = await this.bots.findDetailsByBotSlugAndOrgId(input.botSlug, input.orgId.toString());
    if (!details) return left(new ResourceNotFoundError());
    const nextColors = { ...details.style.colors[input.theme], ...input.patch };
    const colors = { ...details.style.colors, [input.theme]: nextColors };
    const style = BotStyle.create({
      ...details.style.toContract(),
      colors,
      inputPlaceholder: details.style.inputPlaceholder,
      submitButtonText: details.style.submitButtonText,
      showMessageTimestamps: details.style.showMessageTimestamps,
      starterQuestions: details.style.starterQuestions,
      initialMessage: details.style.initialMessage,
      headerStatusText: details.style.headerStatusText,
    });
    const error = style.error;
    if (error) return left(error);
    await this.bots.updateStyle(details.botId.toString(), style);
    return right({ palette: BotColorPalette.create(nextColors) });
  }
}
