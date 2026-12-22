import type { UseFormReturn } from "react-hook-form";

import type { Bot, ChatTheme, ChatWidgetConfig } from "@/api/bots/types";

import { BotBehaviorSection } from "./bot-behavior-section";
import { BotInformationSection } from "./bot-information-section";
import { BotInstructionsSection } from "./bot-instructions-section";
import { KnowledgeDescriptionSetting } from "./knowledge-description-setting";
import { ChatConfigSection } from "./chat-config-section";
import type {
  BehaviorFormValues,
  InformationFormValues,
  InstructionsFormValues,
} from "./form-utils";

type BotPlaygroundSectionsProps = {
  bot: Bot;
  behaviorForm: UseFormReturn<BehaviorFormValues>;
  informationForm: UseFormReturn<InformationFormValues>;
  instructionsForm: UseFormReturn<InstructionsFormValues>;
  isAnyMutationPending: boolean;
  isOtherMutationPending: boolean;
  onBehaviorSubmit: (values: BehaviorFormValues) => void;
  onChatConfigSavingChange: (isSaving: boolean) => void;
  onInformationSubmit: (values: InformationFormValues) => void;
  onInstructionsSubmit: (values: InstructionsFormValues) => void;
  onLiveChatConfigChange: (config: ChatWidgetConfig) => void;
  onPaletteThemeChange: (theme: ChatTheme) => void;
  paletteTheme: ChatTheme;
};

export function BotPlaygroundSections({
  bot,
  behaviorForm,
  informationForm,
  instructionsForm,
  isAnyMutationPending,
  isOtherMutationPending,
  onBehaviorSubmit,
  onChatConfigSavingChange,
  onInformationSubmit,
  onInstructionsSubmit,
  onLiveChatConfigChange,
  onPaletteThemeChange,
  paletteTheme,
}: BotPlaygroundSectionsProps) {
  return (
    <div className="min-w-0 space-y-6">
      <BotInformationSection
        form={informationForm}
        isSaving={isAnyMutationPending}
        descriptionManaged={bot.autoUpdateKnowledgeDescription}
        onSubmit={onInformationSubmit}
      />
      <KnowledgeDescriptionSetting
        enabled={bot.autoUpdateKnowledgeDescription}
      />
      <BotBehaviorSection
        form={behaviorForm}
        isSaving={isAnyMutationPending}
        onSubmit={onBehaviorSubmit}
      />
      <BotInstructionsSection
        form={instructionsForm}
        isSaving={isAnyMutationPending}
        onSubmit={onInstructionsSubmit}
      />
      <ChatConfigSection
        bot={bot}
        isOtherMutationPending={isOtherMutationPending}
        onLiveChatConfigChange={onLiveChatConfigChange}
        onPaletteThemeChange={onPaletteThemeChange}
        onSavingChange={onChatConfigSavingChange}
        paletteTheme={paletteTheme}
      />
    </div>
  );
}
