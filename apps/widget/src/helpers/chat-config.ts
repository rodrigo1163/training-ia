import type {
  BotStyle,
  ChatColorPalette,
  ChatConfig,
  ChatTheme,
} from "../types/chat";

type ConcreteChatColorPalette = {
  [Field in keyof ChatColorPalette]: string;
};

type ResolvedBotStyle = Omit<
  BotStyle,
  | "colors"
  | "launcherSize"
  | "launcherIcon"
  | "chatBorderWidth"
  | "chatFontFamily"
  | "chatMessageFontSize"
  | "chatWidth"
  | "chatHeight"
  | "chatRadius"
  | "messageRadius"
  | "chatShadow"
  | "floatingPosition"
> & {
  colors: Record<ChatTheme, ConcreteChatColorPalette>;
  launcherSize: number;
  launcherIcon: NonNullable<BotStyle["launcherIcon"]>;
  chatBorderWidth: number;
  chatFontFamily: NonNullable<BotStyle["chatFontFamily"]>;
  chatMessageFontSize: NonNullable<BotStyle["chatMessageFontSize"]>;
  chatWidth: number;
  chatHeight: number;
  chatRadius: number;
  messageRadius: number;
  chatShadow: NonNullable<BotStyle["chatShadow"]>;
  floatingPosition: NonNullable<BotStyle["floatingPosition"]>;
};

export type ResolvedChatConfig = Omit<
  ChatConfig,
  | "style"
  | "inputPlaceholder"
  | "submitButtonText"
  | "initialMessage"
  | "assistantName"
> & {
  inputPlaceholder: string;
  submitButtonText: string;
  initialMessage: string;
  assistantName: string;
  style: ResolvedBotStyle;
};

const defaultLightColorPalette: ConcreteChatColorPalette = {
  chatBackgroundColor: "#ffffff",
  headerFooterBackgroundColor: "#0865cf",
  footerBackgroundColor: "#f8fafc",
  inputBackgroundColor: "#ffffff",
  inputTextColor: "#111827",
  starterQuestionsTextColor: "#1f2937",
  assistantMessageBackgroundColor: "#f6f8fc",
  assistantMessageTextColor: "#111827",
  userMessageBackgroundColor: "#0865cf",
  userMessageTextColor: "#ffffff",
  launcherBackgroundColor: "#0865cf",
  chatBorderColor: "#e3eaf3",
};

const defaultDarkColorPalette: ConcreteChatColorPalette = {
  chatBackgroundColor: "#111827",
  headerFooterBackgroundColor: "#1f2937",
  footerBackgroundColor: "#1f2937",
  inputBackgroundColor: "#111827",
  inputTextColor: "#f9fafb",
  starterQuestionsTextColor: "#f9fafb",
  assistantMessageBackgroundColor: "#1f2937",
  assistantMessageTextColor: "#f9fafb",
  userMessageBackgroundColor: "#2563eb",
  userMessageTextColor: "#ffffff",
  launcherBackgroundColor: "#2563eb",
  chatBorderColor: "#374151",
};

const defaultStyle: ResolvedBotStyle = {
  colors: {
    light: defaultLightColorPalette,
    dark: defaultDarkColorPalette,
  },
  launcherSize: 56,
  launcherIcon: "chat",
  chatBorderWidth: 0,
  chatFontFamily: "sans",
  chatMessageFontSize: "md",
  chatWidth: 424,
  chatHeight: 676,
  chatRadius: 12,
  messageRadius: 8,
  chatShadow: "2xl",
  floatingPosition: "bottom-right",
};

export const defaultChatConfig: ResolvedChatConfig = {
  avatarUrl: null,
  inputPlaceholder: "Digite sua mensagem...",
  submitButtonText: "Enviar",
  showMessageTimestamps: false,
  starterQuestions: [],
  generateStarterQuestionsAfterResponse: false,
  initialMessage: "Olá! 👋 Como posso ajudar você hoje?",
  assistantName: "Assistente virtual",
  headerStatusText: "Estamos online",
  style: defaultStyle,
};

export function resolveColorPalette(
  theme: ChatTheme,
  style?: BotStyle | null,
): ConcreteChatColorPalette {
  const defaults =
    theme === "light" ? defaultLightColorPalette : defaultDarkColorPalette;
  const configuredColors = style?.colors?.[theme];

  return Object.fromEntries(
    Object.keys(defaults).map((field) => {
      const key = field as keyof ConcreteChatColorPalette;
      return [key, configuredColors?.[key] ?? defaults[key]];
    }),
  ) as ConcreteChatColorPalette;
}

function resolveStyle(style?: BotStyle | null): ResolvedBotStyle {
  return {
    colors: {
      light: resolveColorPalette("light", style),
      dark: resolveColorPalette("dark", style),
    },
    launcherSize: style?.launcherSize ?? defaultStyle.launcherSize,
    launcherIcon: style?.launcherIcon ?? defaultStyle.launcherIcon,
    chatBorderWidth: style?.chatBorderWidth ?? defaultStyle.chatBorderWidth,
    chatFontFamily: style?.chatFontFamily ?? defaultStyle.chatFontFamily,
    chatMessageFontSize:
      style?.chatMessageFontSize ?? defaultStyle.chatMessageFontSize,
    chatWidth: style?.chatWidth ?? defaultStyle.chatWidth,
    chatHeight: style?.chatHeight ?? defaultStyle.chatHeight,
    chatRadius: style?.chatRadius ?? defaultStyle.chatRadius,
    messageRadius: style?.messageRadius ?? defaultStyle.messageRadius,
    chatShadow: style?.chatShadow ?? defaultStyle.chatShadow,
    floatingPosition:
      style?.floatingPosition ?? defaultStyle.floatingPosition,
  };
}

export function resolveChatConfig(
  config?: Partial<ChatConfig> | null,
): ResolvedChatConfig {
  return {
    avatarUrl: config?.avatarUrl ?? defaultChatConfig.avatarUrl,
    inputPlaceholder:
      config?.inputPlaceholder ?? defaultChatConfig.inputPlaceholder,
    submitButtonText:
      config?.submitButtonText ?? defaultChatConfig.submitButtonText,
    showMessageTimestamps:
      config?.showMessageTimestamps ?? defaultChatConfig.showMessageTimestamps,
    starterQuestions:
      config?.starterQuestions ?? defaultChatConfig.starterQuestions,
    generateStarterQuestionsAfterResponse:
      config?.generateStarterQuestionsAfterResponse ??
      defaultChatConfig.generateStarterQuestionsAfterResponse,
    initialMessage: config?.initialMessage ?? defaultChatConfig.initialMessage,
    assistantName:
      config?.assistantName?.trim() || defaultChatConfig.assistantName,
    headerStatusText:
      config?.headerStatusText === null
        ? null
        : (config?.headerStatusText ?? defaultChatConfig.headerStatusText),
    style: resolveStyle(config?.style),
  };
}

export function resolveActiveTheme(
  mode: "test" | "public",
  previewTheme: ChatTheme | undefined,
  systemTheme: ChatTheme,
): ChatTheme {
  return mode === "test" ? (previewTheme ?? "light") : systemTheme;
}
