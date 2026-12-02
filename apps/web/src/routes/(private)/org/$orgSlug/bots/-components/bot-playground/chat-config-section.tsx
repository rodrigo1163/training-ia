import { getRouteApi } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useEditChatConfigMutation } from "@/hooks/use-bots";
import type {
  Bot,
  ChatConfigPatch,
  ChatWidgetConfig,
} from "@/api/bots/types";
import {
  CHAT_COLOR_FIELDS,
  DEFAULT_CHAT_MODEL_ID,
  getChatModelDefinition,
  STARTER_QUESTIONS_MODEL_ID,
  type BotStyle,
  type ChatTheme,
} from "@training-ia/contracts";
import { toast } from "@training-ia/ui/components/ui/toast";

import { AiConfigurationSection } from "./ai-configuration-section";
import { ChatAvatarSection } from "./chat-avatar-section";
import { ChatConfigurationSection } from "./chat-configuration-section";
import { ChatStyleSection } from "./chat-style-section";
import { StarterQuestionsSection } from "./starter-questions-section";
import {
  chatConfigSchema,
  getChatConfigValues,
  hasDirtyStarterQuestions,
  toNullableText,
  type ChatConfigFormValues,
} from "./form-utils";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

function normalizePalette(
  palette: ChatConfigFormValues["style"]["colors"]["light"],
) {
  return Object.fromEntries(
    CHAT_COLOR_FIELDS.map((field) => [field, toNullableText(palette[field])]),
  ) as BotStyle["colors"]["light"];
}

function getLiveStyle(
  style: BotStyle,
  values: ChatConfigFormValues,
): BotStyle {
  return {
    ...style,
    colors: {
      light: normalizePalette(values.style.colors.light),
      dark: normalizePalette(values.style.colors.dark),
    },
    chatWidth: values.chatWidth,
    chatHeight: values.chatHeight,
    chatRadius: values.chatRadius,
    messageRadius: values.messageRadius,
    chatShadow: values.chatShadow,
    floatingPosition: values.floatingPosition,
  };
}

export function ChatConfigSection({
  bot,
  isOtherMutationPending,
  onLiveChatConfigChange,
  onPaletteThemeChange,
  onSavingChange,
  paletteTheme,
}: {
  bot: Bot;
  isOtherMutationPending: boolean;
  onLiveChatConfigChange: (config: ChatWidgetConfig) => void;
  onPaletteThemeChange: (theme: ChatTheme) => void;
  onSavingChange: (isSaving: boolean) => void;
  paletteTheme: ChatTheme;
}) {
  const { botSlug, orgSlug } = botDetailsRouteApi.useParams();
  const chatConfigMutation = useEditChatConfigMutation(orgSlug, botSlug);
  const chatForm = useForm<ChatConfigFormValues>({
    defaultValues: getChatConfigValues(bot.chatConfig, bot.style),
    mode: "onChange",
    resolver: zodResolver(chatConfigSchema),
  });
  const isSaving = chatConfigMutation.isPending || isOtherMutationPending;
  const previousBotSlugRef = useRef(botSlug);
  const liveValues = useWatch({ control: chatForm.control });
  const selectedModel = liveValues.model ?? null;
  const selectedModelDefinition = getChatModelDefinition(
    selectedModel ?? DEFAULT_CHAT_MODEL_ID,
  );
  const primaryModelDefinition =
    selectedModelDefinition?.purpose === "chat"
      ? selectedModelDefinition
      : getChatModelDefinition(DEFAULT_CHAT_MODEL_ID)!;
  const suggestionsModel = getChatModelDefinition(STARTER_QUESTIONS_MODEL_ID);

  useEffect(() => {
    if (
      !primaryModelDefinition.supportsTemperature &&
      liveValues.temperature !== null
    ) {
      chatForm.setValue("temperature", null, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }

    if (
      !primaryModelDefinition.supportsMaxTokens &&
      liveValues.maxTokens !== null
    ) {
      chatForm.setValue("maxTokens", null, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  }, [
    chatForm,
    liveValues.maxTokens,
    liveValues.temperature,
    primaryModelDefinition,
  ]);

  const liveChatConfig = useMemo<ChatWidgetConfig>(
    () => ({
      ...bot.chatConfig,
      inputPlaceholder: toNullableText(liveValues.inputPlaceholder ?? ""),
      submitButtonText: toNullableText(liveValues.submitButtonText ?? ""),
      showMessageTimestamps: liveValues.showMessageTimestamps ?? false,
      starterQuestions: (liveValues.starterQuestions ?? [])
        .map(({ value }) => (value ?? "").trim())
        .filter(Boolean),
      initialMessage: toNullableText(liveValues.initialMessage ?? ""),
      assistantName: bot.chatConfig.assistantName,
      headerStatusText: toNullableText(liveValues.headerStatusText ?? ""),
      style: getLiveStyle(bot.style, liveValues as ChatConfigFormValues),
    }),
    [bot.chatConfig, bot.style, liveValues],
  );

  useEffect(() => {
    onLiveChatConfigChange(liveChatConfig);
  }, [liveChatConfig, onLiveChatConfigChange]);

  useEffect(() => {
    onSavingChange(chatConfigMutation.isPending);
  }, [chatConfigMutation.isPending, onSavingChange]);

  useEffect(() => {
    const botChanged = previousBotSlugRef.current !== botSlug;

    if (botChanged || !chatForm.formState.isDirty) {
      chatForm.reset(getChatConfigValues(bot.chatConfig, bot.style));
    }
    previousBotSlugRef.current = botSlug;
  }, [botSlug, bot.chatConfig, bot.style, chatForm]);

  function onSubmit(values: ChatConfigFormValues) {
    if (isSaving) return;

    const dirtyFields = chatForm.formState.dirtyFields;
    const patch: ChatConfigPatch = {};

    if (dirtyFields.inputPlaceholder) {
      patch.inputPlaceholder = toNullableText(values.inputPlaceholder);
    }
    if (dirtyFields.submitButtonText) {
      patch.submitButtonText = toNullableText(values.submitButtonText);
    }
    if (dirtyFields.showMessageTimestamps) {
      patch.showMessageTimestamps = values.showMessageTimestamps;
    }
    if (hasDirtyStarterQuestions(dirtyFields.starterQuestions)) {
      patch.starterQuestions = values.starterQuestions
        .map(({ value }) => value.trim())
        .filter(Boolean);
    }
    if (dirtyFields.initialMessage) {
      patch.initialMessage = toNullableText(values.initialMessage);
    }
    if (dirtyFields.headerStatusText) {
      patch.headerStatusText = toNullableText(values.headerStatusText);
    }

    const styleFields = [
      "chatWidth",
      "chatHeight",
      "chatRadius",
      "messageRadius",
      "chatShadow",
      "floatingPosition",
    ] as const;
    const isStyleDirty =
      Boolean(dirtyFields.style) ||
      styleFields.some((field) => Boolean(dirtyFields[field]));
    if (isStyleDirty) patch.style = getLiveStyle(bot.style, values);

    if (dirtyFields.model) patch.model = values.model;
    if (dirtyFields.temperature) patch.temperature = values.temperature;
    if (dirtyFields.maxTokens) patch.maxTokens = values.maxTokens;
    if (dirtyFields.maxMessagesPerDay) {
      patch.maxMessagesPerDay = values.maxMessagesPerDay;
    }
    if (dirtyFields.maxUserMessagesPerConversation) {
      patch.maxUserMessagesPerConversation =
        values.maxUserMessagesPerConversation;
    }
    if (dirtyFields.generateStarterQuestionsAfterResponse) {
      patch.generateStarterQuestionsAfterResponse =
        values.generateStarterQuestionsAfterResponse;
    }

    chatConfigMutation.mutate(patch, {
      onError: (error) => {
        toast.add({ title: error.message, type: "error" });
      },
      onSuccess: (updatedBot) => {
        chatForm.reset(getChatConfigValues(updatedBot.chatConfig, updatedBot.style));
        toast.add({
          title: "Chat configuration saved successfully.",
          type: "success",
        });
      },
    });
  }

  return (
    <form noValidate onSubmit={chatForm.handleSubmit(onSubmit)}>
      <ChatAvatarSection bot={bot} />
      <ChatConfigurationSection form={chatForm} isSaving={isSaving} />
      <StarterQuestionsSection form={chatForm} isSaving={isSaving} />
      <ChatStyleSection
        form={chatForm}
        isSaving={isSaving}
        onPaletteThemeChange={onPaletteThemeChange}
        paletteTheme={paletteTheme}
      />
      <AiConfigurationSection
        form={chatForm}
        isSaving={isSaving}
        primaryModelDefinition={primaryModelDefinition}
        suggestionsModel={suggestionsModel}
      />
    </form>
  );
}
