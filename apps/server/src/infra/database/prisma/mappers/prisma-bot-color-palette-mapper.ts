import { BotColorPalette } from '@/domain/enterprise/entities/value-objects/bot-color-palette';
import type { BotStyle } from '@/domain/enterprise/entities/value-objects/bot-style';
import type { ChatColorPalette, ChatTheme } from '@training-ia/contracts';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';

const paletteFields = [
  'chatBackgroundColor',
  'headerFooterBackgroundColor',
  'footerBackgroundColor',
  'inputBackgroundColor',
  'inputTextColor',
  'starterQuestionsTextColor',
  'assistantMessageBackgroundColor',
  'assistantMessageTextColor',
  'userMessageBackgroundColor',
  'userMessageTextColor',
  'launcherBackgroundColor',
  'chatBorderColor',
] as const;

type BotColorPaletteRow = Prisma.BotColorPaletteGetPayload<{}>;

export class PrismaBotColorPaletteMapper {
  static toDomain(raw: BotColorPaletteRow): BotColorPalette {
    return BotColorPalette.create(
      Object.fromEntries(
        paletteFields.map((field) => [field, raw[field]]),
      ) as ChatColorPalette,
    );
  }

  static toPrisma(
    botId: string,
    theme: ChatTheme,
    palette: BotColorPalette,
  ): Prisma.BotColorPaletteUncheckedCreateInput {
    return {
      botId,
      theme: theme.toUpperCase() as 'LIGHT' | 'DARK',
      ...palette.toContract(),
    };
  }

  static palettesToPrisma(
    botId: string,
    style: BotStyle,
  ): Prisma.BotColorPaletteUncheckedCreateInput[] {
    return (['light', 'dark'] as const).map((theme) =>
      this.toPrisma(
        botId,
        theme,
        BotColorPalette.create(style.colors[theme]),
      ),
    );
  }
}
