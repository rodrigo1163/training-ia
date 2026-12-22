import { getRouteApi } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  useEditBotMutation,
  useEditBotBehaviorMutation,
} from "@/hooks/use-bots";
import type {
  Bot,
  ChatTheme,
  ChatWidgetConfig,
  EditBotInput,
} from "@/api/bots/types";
import { toast } from "@training-ia/ui/components/ui/toast";

import { BotChat } from "../bot-chat";
import {
  botBehaviorSchema,
  botInformationSchema,
  botInstructionsSchema,
  getBehaviorValues,
  getInformationValues,
  getInstructionsValues,
  DEFAULT_BOT_SYSTEM_PROMPT,
  type BehaviorFormValues,
  type InformationFormValues,
  type InstructionsFormValues,
} from "./form-utils";
import { BotPlaygroundSections } from "./sections";
import { useKnowledgeDescriptionEvents } from "@/hooks/use-knowledge-description-events";

const botDetailsRouteApi = getRouteApi("/(private)/org/$orgSlug/bots/$botSlug");

function getEditBotInput(
  bot: Bot,
  values: Partial<EditBotInput>,
): EditBotInput {
  return {
    name: bot.name,
    description: bot.description,
    personality: bot.personality,
    language: bot.language,
    systemMessage: bot.systemMessage,
    ...values,
  };
}

export function BotPlayground({
  bot,
  onOpenEmbed,
}: {
  bot: Bot;
  onOpenEmbed: () => Promise<void>;
}) {
  const { botSlug, orgSlug } = botDetailsRouteApi.useParams();
  useKnowledgeDescriptionEvents({ orgSlug, botSlug, botId: bot.id });
  const [liveChatConfig, setLiveChatConfig] = useState<ChatWidgetConfig>({
    ...bot.chatConfig,
    style: bot.style,
  });
  const [paletteTheme, setPaletteTheme] = useState<ChatTheme>("light");
  const [isChatConfigSaving, setIsChatConfigSaving] = useState(false);
  const handleLiveChatConfigChange = useCallback((config: ChatWidgetConfig) => {
    setLiveChatConfig((current) =>
      JSON.stringify(current) === JSON.stringify(config) ? current : config,
    );
  }, []);

  useEffect(() => {
    setLiveChatConfig({ ...bot.chatConfig, style: bot.style });
  }, [bot.chatConfig, bot.style]);

  const informationForm = useForm<InformationFormValues>({
    defaultValues: getInformationValues(bot),
    resolver: zodResolver(botInformationSchema),
  });
  const behaviorForm = useForm<BehaviorFormValues>({
    defaultValues: getBehaviorValues(bot),
    resolver: zodResolver(botBehaviorSchema),
  });
  const instructionsForm = useForm<InstructionsFormValues>({
    defaultValues: getInstructionsValues(bot),
    resolver: zodResolver(botInstructionsSchema),
  });

  const previousBotSlugRef = useRef(botSlug);

  useEffect(() => {
    const botChanged = previousBotSlugRef.current !== botSlug;

    if (botChanged || !informationForm.formState.isDirty) {
      informationForm.reset(getInformationValues(bot));
    }
    if (botChanged || !behaviorForm.formState.isDirty) {
      behaviorForm.reset(getBehaviorValues(bot));
    }
    if (botChanged || !instructionsForm.formState.isDirty) {
      instructionsForm.reset(getInstructionsValues(bot));
    }
    previousBotSlugRef.current = botSlug;
  }, [bot, botSlug, behaviorForm, informationForm, instructionsForm]);

  const informationMutation = useEditBotMutation(orgSlug, botSlug);
  const behaviorMutation = useEditBotBehaviorMutation(orgSlug, botSlug);
  const instructionsMutation = useEditBotBehaviorMutation(orgSlug, botSlug);
  const isOtherMutationPending =
    informationMutation.isPending ||
    behaviorMutation.isPending ||
    instructionsMutation.isPending;
  const isAnyMutationPending = isChatConfigSaving || isOtherMutationPending;
  const handleChatConfigSavingChange = useCallback((isSaving: boolean) => {
    setIsChatConfigSaving(isSaving);
  }, []);

  function onError(error: Error) {
    toast.add({ title: error.message, type: "error" });
  }

  function showSuccessToast() {
    toast.add({ title: "Bot updated successfully.", type: "success" });
  }

  function onInformationSubmit(values: InformationFormValues) {
    if (isAnyMutationPending) return;

    informationMutation.mutate(
      getEditBotInput(bot, {
        name: values.name,
        description: values.description || null,
      }),
      {
        onError,
        onSuccess: () => {
          informationForm.reset(values);
          showSuccessToast();
        },
      },
    );
  }

  function onBehaviorSubmit(values: BehaviorFormValues) {
    if (isAnyMutationPending) return;

    behaviorMutation.mutate(
      { personality: values.personality, language: values.language },
      {
        onError,
        onSuccess: () => {
          behaviorForm.reset(values);
          showSuccessToast();
        },
      },
    );
  }

  function onInstructionsSubmit(values: InstructionsFormValues) {
    if (isAnyMutationPending) return;

    instructionsMutation.mutate(
      {
        systemMessage:
          values.systemMessage.trim() === DEFAULT_BOT_SYSTEM_PROMPT
            ? null
            : values.systemMessage || null,
      },
      {
        onError,
        onSuccess: () => {
          instructionsForm.reset(values);
          showSuccessToast();
        },
      },
    );
  }

  return (
    <div className="grid min-w-0 flex-1 grid-cols-1 lg:items-start lg:grid-cols-[minmax(0,1fr)_minmax(24rem,26.5rem)]">
      <div className="min-w-0 lg:pr-3">
        <BotPlaygroundSections
          behaviorForm={behaviorForm}
          bot={bot}
          informationForm={informationForm}
          instructionsForm={instructionsForm}
          isAnyMutationPending={isAnyMutationPending}
          isOtherMutationPending={isOtherMutationPending}
          onBehaviorSubmit={onBehaviorSubmit}
          onChatConfigSavingChange={handleChatConfigSavingChange}
          onInformationSubmit={onInformationSubmit}
          onInstructionsSubmit={onInstructionsSubmit}
          onLiveChatConfigChange={handleLiveChatConfigChange}
          onPaletteThemeChange={setPaletteTheme}
          paletteTheme={paletteTheme}
        />
      </div>

      <aside className="min-w-0 lg:sticky lg:top-4 lg:z-10 lg:self-start">
        <div className="min-w-0 lg:min-h-[32rem]">
          <div className="w-full">
            <BotChat
              chatConfig={liveChatConfig}
              previewTheme={paletteTheme}
              onOpenEmbed={onOpenEmbed}
            />
          </div>
        </div>
      </aside>
    </div>
  );
}
