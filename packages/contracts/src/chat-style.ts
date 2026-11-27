export const chatThemes = ["light", "dark"] as const;
export type ChatTheme = (typeof chatThemes)[number];

export type ChatColorPalette = {
  chatBackgroundColor: string | null;
  headerFooterBackgroundColor: string | null;
  footerBackgroundColor: string | null;
  inputBackgroundColor: string | null;
  inputTextColor: string | null;
  starterQuestionsTextColor: string | null;
  assistantMessageBackgroundColor: string | null;
  assistantMessageTextColor: string | null;
  userMessageBackgroundColor: string | null;
  userMessageTextColor: string | null;
  launcherBackgroundColor: string | null;
  chatBorderColor: string | null;
};

export type ChatShadow = "none" | "sm" | "md" | "lg" | "2xl";
export type FloatingPosition = "bottom-right" | "bottom-left";
export type LauncherIcon = "chat" | "bot" | "sparkles" | "avatar";
export type ChatFontFamily = "sans" | "serif" | "mono";
export type ChatMessageFontSize = "sm" | "md" | "lg";

export type BotStyle = {
  colors: Record<ChatTheme, ChatColorPalette>;
  avatarUrl: string | null;
  launcherSize: number | null;
  launcherIcon: LauncherIcon | null;
  chatBorderWidth: number | null;
  chatFontFamily: ChatFontFamily | null;
  chatMessageFontSize: ChatMessageFontSize | null;
  chatWidth: number | null;
  chatHeight: number | null;
  chatRadius: number | null;
  messageRadius: number | null;
  chatShadow: ChatShadow | null;
  floatingPosition: FloatingPosition | null;
};

export const CHAT_COLOR_FIELDS = [
  "chatBackgroundColor",
  "headerFooterBackgroundColor",
  "footerBackgroundColor",
  "inputBackgroundColor",
  "inputTextColor",
  "starterQuestionsTextColor",
  "assistantMessageBackgroundColor",
  "assistantMessageTextColor",
  "userMessageBackgroundColor",
  "userMessageTextColor",
  "launcherBackgroundColor",
  "chatBorderColor",
] as const satisfies readonly (keyof ChatColorPalette)[];

export const chatShadows = ["none", "sm", "md", "lg", "2xl"] as const;
export const floatingPositions = ["bottom-right", "bottom-left"] as const;
export const launcherIcons = ["chat", "bot", "sparkles", "avatar"] as const;
export const chatFontFamilies = ["sans", "serif", "mono"] as const;
export const chatMessageFontSizes = ["sm", "md", "lg"] as const;

export const CHAT_STYLE_LIMITS = {
  chatWidth: { min: 320, max: 600 },
  chatHeight: { min: 480, max: 800 },
  chatRadius: { min: 0, max: 32 },
  messageRadius: { min: 0, max: 24 },
  launcherSize: { min: 48, max: 72, step: 4 },
  chatBorderWidth: { min: 0, max: 4 },
} as const;
