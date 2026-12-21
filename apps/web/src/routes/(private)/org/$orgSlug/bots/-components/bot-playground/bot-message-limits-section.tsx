import { getRouteApi } from "@tanstack/react-router";

import {
  useEditBotMaxMessagesPerDayMutation,
  useEditBotMaxUserMessagesPerConversationMutation,
} from "@/hooks/use-bots";
import type { Bot } from "@/api/bots/types";

import { BotMessageLimitForm } from "./bot-message-limit-form";
import { MAX_CHAT_MESSAGE_LIMIT } from "./form-utils";

const botDetailsRouteApi = getRouteApi("/(private)/org/$orgSlug/bots/$botSlug");

export function BotMessageLimitsSection({
  bot,
  isOtherMutationPending,
}: {
  bot: Bot;
  isOtherMutationPending: boolean;
}) {
  const { botSlug, orgSlug } = botDetailsRouteApi.useParams();
  const dailyLimitMutation = useEditBotMaxMessagesPerDayMutation(
    orgSlug,
    botSlug,
  );
  const conversationLimitMutation =
    useEditBotMaxUserMessagesPerConversationMutation(orgSlug, botSlug);

  return (
    <section className="mt-6 rounded-lg border bg-card p-6">
      <div>
        <h3 className="font-medium">Limites de uso</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure cada limite separadamente. Deixe um campo ilimitado para
          permitir mensagens sem esse limite.
        </p>
      </div>

      <div className="mt-6 grid min-w-0 gap-5 md:grid-cols-2">
        <BotMessageLimitForm
          defaultSliderValue={100}
          description={`Opcional. Defina um limite diário de até ${MAX_CHAT_MESSAGE_LIMIT.toLocaleString()} mensagens.`}
          fieldId="max-messages-per-day"
          isSaving={isOtherMutationPending || dailyLimitMutation.isPending}
          label="Máximo de mensagens por dia"
          onSave={(value) => dailyLimitMutation.mutateAsync(value)}
          value={bot.chatConfig.maxMessagesPerDay}
        />
        <BotMessageLimitForm
          defaultSliderValue={10}
          description={`Opcional. Defina um limite por conversa de até ${MAX_CHAT_MESSAGE_LIMIT.toLocaleString()} mensagens.`}
          fieldId="max-user-messages-per-conversation"
          isSaving={
            isOtherMutationPending || conversationLimitMutation.isPending
          }
          label="Máximo de mensagens do usuário por conversa"
          onSave={(value) => conversationLimitMutation.mutateAsync(value)}
          value={bot.chatConfig.maxUserMessagesPerConversation}
        />
      </div>
    </section>
  );
}
