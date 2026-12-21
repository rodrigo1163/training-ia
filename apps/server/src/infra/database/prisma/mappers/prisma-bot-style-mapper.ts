import { BotStyle } from '@/domain/enterprise/entities/value-objects/bot-style';
import type { BotStyle as BotStyleContract, ChatColorPalette } from '@training-ia/contracts';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';
import { PrismaBotColorPaletteMapper } from './prisma-bot-color-palette-mapper';

type BotStyleRow = Prisma.BotStyleGetPayload<{}>;
type BotStyleWithPalettes = Prisma.BotStyleGetPayload<{
  include: { palettes: true };
}>;

export class PrismaBotStyleMapper {
  static toDomain(raw: BotStyleRow | BotStyleWithPalettes | null): BotStyle {
    const palettes = raw && 'palettes' in raw ? raw.palettes : [];
    const defaultStyle = BotStyle.createDefault();
    const palette = (theme: 'LIGHT' | 'DARK'): ChatColorPalette => {
      const row = palettes.find((item) => item.theme === theme);
      const fallback = defaultStyle.colors[theme === 'LIGHT' ? 'light' : 'dark'];

      return row
        ? PrismaBotColorPaletteMapper.toDomain(row).toContract()
        : fallback;
    };

    return BotStyle.create({
      colors: { light: palette('LIGHT'), dark: palette('DARK') },
      launcherSize: raw?.launcherSize ?? null,
      launcherIcon: (raw?.launcherIcon as BotStyleContract['launcherIcon']) ?? null,
      chatBorderWidth: raw?.chatBorderWidth ?? null,
      chatFontFamily: (raw?.chatFontFamily as BotStyleContract['chatFontFamily']) ?? null,
      chatMessageFontSize: (raw?.chatMessageFontSize as BotStyleContract['chatMessageFontSize']) ?? null,
      chatWidth: raw?.chatWidth ?? null,
      chatHeight: raw?.chatHeight ?? null,
      chatRadius: raw?.chatRadius ?? null,
      messageRadius: raw?.messageRadius ?? null,
      chatShadow: (raw?.chatShadow as BotStyleContract['chatShadow']) ?? null,
      floatingPosition: (raw?.floatingPosition as BotStyleContract['floatingPosition']) ?? null,
      inputPlaceholder: raw?.inputPlaceholder ?? null,
      submitButtonText: raw?.submitButtonText ?? null,
      showMessageTimestamps: raw?.showMessageTimestamps ?? false,
      starterQuestions: raw?.starterQuestions ?? [],
      initialMessage: raw?.initialMessage ?? null,
      headerStatusText: raw?.headerStatusText ?? null,
    });
  }

  static toPrisma(
    botId: string,
    style: BotStyle,
  ): Prisma.BotStyleUncheckedCreateInput {
    return {
      botId,
      inputPlaceholder: style.inputPlaceholder,
      submitButtonText: style.submitButtonText,
      showMessageTimestamps: style.showMessageTimestamps,
      starterQuestions: style.starterQuestions,
      initialMessage: style.initialMessage,
      headerStatusText: style.headerStatusText,
      launcherSize: style.launcherSize,
      launcherIcon: style.launcherIcon,
      chatBorderWidth: style.chatBorderWidth,
      chatFontFamily: style.chatFontFamily,
      chatMessageFontSize: style.chatMessageFontSize,
      chatWidth: style.chatWidth,
      chatHeight: style.chatHeight,
      chatRadius: style.chatRadius,
      messageRadius: style.messageRadius,
      chatShadow: style.chatShadow,
      floatingPosition: style.floatingPosition,
    };
  }

}
