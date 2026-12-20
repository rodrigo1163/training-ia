import type { ChatConfigPatch } from "./types";
import { editBotStyle } from './edit-bot-style';
import { editBotBehavior } from './edit-bot-behavior';
import { editBotSettings } from './edit-bot-settings';

export async function editChatConfig(
  orgSlug: string,
  botSlug: string,
  patch: ChatConfigPatch,
): Promise<void> {
  const { style, inputPlaceholder, submitButtonText, showMessageTimestamps, starterQuestions, initialMessage, headerStatusText, generateStarterQuestionsAfterResponse, model, temperature, maxTokens, maxMessagesPerDay, maxUserMessagesPerConversation } = patch;
  const stylePatch = {
    ...(style ? { ...style } : {}),
    ...(inputPlaceholder !== undefined ? { inputPlaceholder } : {}),
    ...(submitButtonText !== undefined ? { submitButtonText } : {}),
    ...(showMessageTimestamps !== undefined ? { showMessageTimestamps } : {}),
    ...(starterQuestions !== undefined ? { starterQuestions } : {}),
    ...(initialMessage !== undefined ? { initialMessage } : {}),
    ...(headerStatusText !== undefined ? { headerStatusText } : {}),
  };
  if (Object.keys(stylePatch).length > 0) await editBotStyle(orgSlug, botSlug, stylePatch);
  const behaviorPatch = { ...(generateStarterQuestionsAfterResponse !== undefined ? { generateStarterQuestionsAfterResponse } : {}), ...(model !== undefined ? { model } : {}), ...(temperature !== undefined ? { temperature } : {}), ...(maxTokens !== undefined ? { maxTokens } : {}) };
  if (Object.keys(behaviorPatch).length > 0) await editBotBehavior(orgSlug, botSlug, behaviorPatch);
  const settingsPatch = { ...(maxMessagesPerDay !== undefined ? { maxMessagesPerDay } : {}), ...(maxUserMessagesPerConversation !== undefined ? { maxUserMessagesPerConversation } : {}) };
  if (Object.keys(settingsPatch).length > 0) await editBotSettings(orgSlug, botSlug, settingsPatch);
}
