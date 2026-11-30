import {
  CHAT_COLOR_FIELDS,
  CHAT_STYLE_LIMITS,
  chatFontFamilies,
  chatMessageFontSizes,
  chatShadows,
  chatThemes,
  floatingPositions,
  launcherIcons,
  type BotStyle,
  type ChatColorPalette,
} from '@training-ia/contracts';

export {
  CHAT_COLOR_FIELDS,
  CHAT_STYLE_LIMITS,
  chatFontFamilies,
  chatMessageFontSizes,
  chatShadows,
  chatThemes,
  floatingPositions,
  launcherIcons,
};
export type { BotStyle } from '@training-ia/contracts';

const colorPattern =
  /^(?:#[\da-f]{3,4}|#[\da-f]{6}(?:[\da-f]{2})?|rgba?\(\s*(?:\d{1,3}%?)\s*,\s*(?:\d{1,3}%?)\s*,\s*(?:\d{1,3}%?)(?:\s*,\s*(?:\d*\.\d+|\d+(?:\.\d+)?%?))?\s*\)|hsla?\(\s*-?\d+(?:\.\d+)?\s*,\s*\d+(?:\.\d+)?%\s*,\s*\d+(?:\.\d+)?%(?:\s*,\s*(?:\d*\.\d+|\d+(?:\.\d+)?%?))?\s*\))$/i;

export class InvalidBotStyleError extends Error {
  constructor(message: string) {
    super(message);
  }
}

function emptyColorPalette(): ChatColorPalette {
  return {
    chatBackgroundColor: null,
    headerFooterBackgroundColor: null,
    footerBackgroundColor: null,
    inputBackgroundColor: null,
    inputTextColor: null,
    starterQuestionsTextColor: null,
    assistantMessageBackgroundColor: null,
    assistantMessageTextColor: null,
    userMessageBackgroundColor: null,
    userMessageTextColor: null,
    launcherBackgroundColor: null,
    chatBorderColor: null,
  };
}

export function createDefaultBotStyle(): BotStyle {
  return {
    colors: {
      light: emptyColorPalette(),
      dark: emptyColorPalette(),
    },
    avatarUrl: null,
    launcherSize: null,
    launcherIcon: null,
    chatBorderWidth: null,
    chatFontFamily: null,
    chatMessageFontSize: null,
    chatWidth: null,
    chatHeight: null,
    chatRadius: null,
    messageRadius: null,
    chatShadow: null,
    floatingPosition: null,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nullableString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function nullableNumber(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

function normalizePalette(value: unknown): ChatColorPalette {
  const palette = emptyColorPalette();
  if (!isRecord(value)) return palette;

  for (const field of CHAT_COLOR_FIELDS) {
    palette[field] = nullableString(value[field]);
  }

  return palette;
}

export function normalizeBotStyle(value: unknown): BotStyle {
  const source = isRecord(value) ? value : {};
  const colors = isRecord(source.colors) ? source.colors : {};

  return {
    colors: {
      light: normalizePalette(colors.light),
      dark: normalizePalette(colors.dark),
    },
    avatarUrl: nullableString(source.avatarUrl),
    launcherSize: nullableNumber(source.launcherSize),
    launcherIcon:
      typeof source.launcherIcon === 'string' ? source.launcherIcon as BotStyle['launcherIcon'] : null,
    chatBorderWidth: nullableNumber(source.chatBorderWidth),
    chatFontFamily:
      typeof source.chatFontFamily === 'string' ? source.chatFontFamily as BotStyle['chatFontFamily'] : null,
    chatMessageFontSize:
      typeof source.chatMessageFontSize === 'string'
        ? source.chatMessageFontSize as BotStyle['chatMessageFontSize']
        : null,
    chatWidth: nullableNumber(source.chatWidth),
    chatHeight: nullableNumber(source.chatHeight),
    chatRadius: nullableNumber(source.chatRadius),
    messageRadius: nullableNumber(source.messageRadius),
    chatShadow:
      typeof source.chatShadow === 'string' ? source.chatShadow as BotStyle['chatShadow'] : null,
    floatingPosition:
      typeof source.floatingPosition === 'string'
        ? source.floatingPosition as BotStyle['floatingPosition']
        : null,
  };
}

function validateNullableNumber(
  field: string,
  value: unknown,
  options: { min: number; max: number },
): InvalidBotStyleError | null {
  if (value === null) return null;

  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < options.min ||
    value > options.max
  ) {
    return new InvalidBotStyleError(
      `${field} deve ser um número inteiro entre ${options.min} e ${options.max}.`,
    );
  }

  return null;
}

export function validateBotStyle(style: BotStyle): InvalidBotStyleError | null {
  if (style.avatarUrl !== null) {
    if (typeof style.avatarUrl !== 'string' || style.avatarUrl.length > 2000) {
      return new InvalidBotStyleError(
        'avatarUrl deve ter no máximo 2000 caracteres.',
      );
    }

    try {
      new URL(style.avatarUrl);
    } catch {
      return new InvalidBotStyleError('avatarUrl deve ser uma URL válida.');
    }
  }

  for (const theme of chatThemes) {
    for (const field of CHAT_COLOR_FIELDS) {
      const value = style.colors[theme][field];
      if (
        value !== null &&
        (typeof value !== 'string' || !colorPattern.test(value))
      ) {
        return new InvalidBotStyleError(
          `${theme}.${field} deve ser uma cor CSS válida.`,
        );
      }
    }
  }

  for (const [field, limits] of Object.entries(CHAT_STYLE_LIMITS)) {
    const error = validateNullableNumber(
      field,
      style[field as keyof typeof CHAT_STYLE_LIMITS],
      limits,
    );
    if (error) return error;
  }

  if (
    style.launcherSize !== null &&
    (style.launcherSize - CHAT_STYLE_LIMITS.launcherSize.min) %
      CHAT_STYLE_LIMITS.launcherSize.step !==
      0
  ) {
    return new InvalidBotStyleError(
      'launcherSize deve ser 48, 52, 56, 60, 64, 68 ou 72 px.',
    );
  }

  if (
    style.launcherIcon !== null &&
    !launcherIcons.includes(style.launcherIcon)
  ) {
    return new InvalidBotStyleError('launcherIcon deve ser um ícone válido.');
  }
  if (
    style.chatFontFamily !== null &&
    !chatFontFamilies.includes(style.chatFontFamily)
  ) {
    return new InvalidBotStyleError(
      'chatFontFamily deve ser uma família de fontes válida.',
    );
  }
  if (
    style.chatMessageFontSize !== null &&
    !chatMessageFontSizes.includes(style.chatMessageFontSize)
  ) {
    return new InvalidBotStyleError(
      'chatMessageFontSize deve ser um tamanho de fonte válido.',
    );
  }
  if (style.chatShadow !== null && !chatShadows.includes(style.chatShadow)) {
    return new InvalidBotStyleError('chatShadow deve ser uma sombra válida.');
  }
  if (
    style.floatingPosition !== null &&
    !floatingPositions.includes(style.floatingPosition)
  ) {
    return new InvalidBotStyleError(
      'floatingPosition deve ser uma posição válida.',
    );
  }

  return null;
}
