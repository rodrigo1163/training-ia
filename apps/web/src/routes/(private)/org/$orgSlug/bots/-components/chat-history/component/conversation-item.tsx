import { Globe2Icon } from "lucide-react";

import type { ChatHistoryConversation } from "@/api/bots/types";

import { formatDate, getOriginLabel } from "../helpers/chat-history-formatters";
import { ChatMarkdown } from "./chat-markdown";

export function ConversationItem({
  conversation,
  isSelected,
  onSelect,
}: {
  conversation: ChatHistoryConversation;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const lastMessage = conversation.lastMessage;
  const preview =
    lastMessage?.content.trim() ||
    (lastMessage?.status === "FAILED"
      ? "Falha ao gerar resposta."
      : "Sem conteúdo");

  return (
    <button
      aria-current={isSelected ? "true" : undefined}
      className={`flex min-w-0 w-full max-w-full items-start gap-2.5 overflow-hidden rounded-lg p-2.5 text-left transition-colors hover:bg-accent sm:gap-3 sm:p-3 ${
        isSelected ? "bg-accent" : ""
      }`}
      onClick={onSelect}
      type="button"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Globe2Icon aria-hidden="true" className="size-4" />
      </span>
      <span className="w-0 min-w-0 flex-1 overflow-hidden">
        <span className="flex min-w-0 items-center justify-between gap-2">
          <span className="truncate text-sm font-medium">
            {getOriginLabel(conversation.origin)}
          </span>
          <span className="shrink-0 text-[11px] text-muted-foreground">
            {formatDate(conversation.lastMessageAt)}
          </span>
        </span>
        <span className="mt-1 block max-w-full min-w-0 truncate text-xs text-muted-foreground">
          {lastMessage?.role === "USER" ? "Você: " : "Bot: "}
          <ChatMarkdown compact content={preview} />
        </span>
      </span>
    </button>
  );
}
