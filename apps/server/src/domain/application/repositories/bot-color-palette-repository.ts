import type { ChatTheme } from '@training-ia/contracts';
import type { BotColorPalette } from '../../enterprise/entities/value-objects/bot-color-palette';

export abstract class BotColorPaletteRepository {
  abstract findById(
    botId: string,
    theme: ChatTheme,
  ): Promise<BotColorPalette | null>;

  abstract create(
    botId: string,
    theme: ChatTheme,
    palette: BotColorPalette,
  ): Promise<void>;

  abstract update(
    botId: string,
    theme: ChatTheme,
    palette: BotColorPalette,
  ): Promise<void>;
}
