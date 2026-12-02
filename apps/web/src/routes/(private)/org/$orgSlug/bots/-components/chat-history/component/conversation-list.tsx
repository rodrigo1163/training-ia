import type { ChatHistoryConversation } from "@/api/bots/types";

import { ConversationItem } from "./conversation-item";

export function ConversationList({
  conversations,
  conversationId,
  onConversationChange,
}: {
  conversations: ChatHistoryConversation[];
  conversationId?: string;
  onConversationChange: (conversationId: string) => void;
}) {
  return (
    <div className="min-w-0 space-y-1 overflow-hidden p-2">
      {conversations.map((conversation) => (
        <ConversationItem
          conversation={conversation}
          isSelected={conversation.id === conversationId}
          key={conversation.id}
          onSelect={() => onConversationChange(conversation.id)}
        />
      ))}
    </div>
  );
}
