import assert from "node:assert/strict";
import { test } from "node:test";

import {
  resolveActiveTheme,
  resolveChatConfig,
} from "../src/helpers/chat-config.ts";
import type { BotStyle } from "../src/types/chat.ts";

const paletteFields = [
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
] as const;

test("resolves concrete independent palettes when no style is configured", () => {
  const config = resolveChatConfig();

  for (const theme of ["light", "dark"] as const) {
    for (const field of paletteFields) {
      assert.equal(typeof config.style.colors[theme][field], "string");
      assert.notEqual(config.style.colors[theme][field], "");
    }
  }

  assert.notEqual(
    config.style.colors.light.chatBackgroundColor,
    config.style.colors.dark.chatBackgroundColor,
  );
});

test("preserves custom colors independently for each theme", () => {
  const baseStyle = resolveChatConfig().style;
  const style: BotStyle = {
    ...baseStyle,
    colors: {
      light: {
        ...baseStyle.colors.light,
        chatBackgroundColor: "#fef3c7",
      },
      dark: {
        ...baseStyle.colors.dark,
        chatBackgroundColor: "#172554",
      },
    },
  };
  const config = resolveChatConfig({ style });

  assert.equal(config.style.colors.light.chatBackgroundColor, "#fef3c7");
  assert.equal(config.style.colors.dark.chatBackgroundColor, "#172554");
});

test("uses preview theme only in test mode", () => {
  assert.equal(resolveActiveTheme("test", "light", "dark"), "light");
  assert.equal(resolveActiveTheme("test", "dark", "light"), "dark");
  assert.equal(resolveActiveTheme("public", "light", "dark"), "dark");
});

test("updates the public theme when the system theme changes", () => {
  assert.equal(resolveActiveTheme("public", undefined, "light"), "light");
  assert.equal(resolveActiveTheme("public", undefined, "dark"), "dark");
});
