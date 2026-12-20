import {
  CHAT_COLOR_FIELDS,
  CHAT_STYLE_LIMITS,
  chatFontFamilies,
  chatMessageFontSizes,
  chatShadows,
  chatThemes,
  floatingPositions,
  launcherIcons,
  type BotStyle as BotStyleContract,
  type ChatColorPalette,
} from '@training-ia/contracts';
import { ValueObject } from '@/core/entities/value-object';

export interface BotStyleProps extends Omit<BotStyleContract, 'avatarUrl'> {
  inputPlaceholder?: string | null;
  submitButtonText?: string | null;
  showMessageTimestamps?: boolean;
  starterQuestions?: string[];
  initialMessage?: string | null;
  headerStatusText?: string | null;
}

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

export class BotStyle extends ValueObject<BotStyleProps> {
  isValid(): boolean {
    return BotStyle.validate(this.props) === null;
  }

  get error(): InvalidBotStyleError | null {
    return BotStyle.validate(this.props);
  }

  get colors() {
    return {
      light: { ...this.props.colors.light },
      dark: { ...this.props.colors.dark },
    };
  }

  get inputPlaceholder() {
    return this.props.inputPlaceholder ?? null;
  }

  get submitButtonText() {
    return this.props.submitButtonText ?? null;
  }

  get showMessageTimestamps() {
    return this.props.showMessageTimestamps ?? false;
  }

  get starterQuestions() {
    return [...(this.props.starterQuestions ?? [])];
  }

  get initialMessage() {
    return this.props.initialMessage ?? null;
  }

  get headerStatusText() {
    return this.props.headerStatusText ?? null;
  }

  get launcherSize() {
    return this.props.launcherSize;
  }

  get launcherIcon() {
    return this.props.launcherIcon;
  }

  get chatBorderWidth() {
    return this.props.chatBorderWidth;
  }

  get chatFontFamily() {
    return this.props.chatFontFamily;
  }

  get chatMessageFontSize() {
    return this.props.chatMessageFontSize;
  }

  get chatWidth() {
    return this.props.chatWidth;
  }

  get chatHeight() {
    return this.props.chatHeight;
  }

  get chatRadius() {
    return this.props.chatRadius;
  }

  get messageRadius() {
    return this.props.messageRadius;
  }

  get chatShadow() {
    return this.props.chatShadow;
  }

  get floatingPosition() {
    return this.props.floatingPosition;
  }

  toContract(): BotStyleContract {
    return {
      colors: {
        light: { ...this.props.colors.light },
        dark: { ...this.props.colors.dark },
      },
      launcherSize: this.props.launcherSize,
      launcherIcon: this.props.launcherIcon,
      chatBorderWidth: this.props.chatBorderWidth,
      chatFontFamily: this.props.chatFontFamily,
      chatMessageFontSize: this.props.chatMessageFontSize,
      chatWidth: this.props.chatWidth,
      chatHeight: this.props.chatHeight,
      chatRadius: this.props.chatRadius,
      messageRadius: this.props.messageRadius,
      chatShadow: this.props.chatShadow,
      floatingPosition: this.props.floatingPosition,
    };
  }

  static create(props: BotStyleProps | BotStyle): BotStyle {
    return new BotStyle(copyStyle(props instanceof BotStyle ? props.props : props));
  }

  static createDefault(): BotStyle {
    return BotStyle.create(defaultStyle());
  }

  private static validate(style: BotStyleProps): InvalidBotStyleError | null {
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
}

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

function defaultStyle(): BotStyleProps {
  return {
    colors: {
      light: emptyColorPalette(),
      dark: emptyColorPalette(),
    },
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
    inputPlaceholder: null,
    submitButtonText: null,
    showMessageTimestamps: false,
    starterQuestions: [],
    initialMessage: null,
    headerStatusText: null,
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

function copyStyle(style: BotStyleProps): BotStyleProps {
  return {
    ...style,
    starterQuestions: [...(style.starterQuestions ?? [])],
    colors: {
      light: { ...style.colors.light },
      dark: { ...style.colors.dark },
    },
  };
}
