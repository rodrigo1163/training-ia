import type { BotColorPalette } from '@/domain/enterprise/entities/value-objects/bot-color-palette';

export class BotColorPalettePresenter {
  static toHTTP(theme: 'light' | 'dark', palette: BotColorPalette) {
    return { theme, ...palette.toContract() };
  }
}
