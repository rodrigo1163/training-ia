import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Globe2Icon } from "lucide-react";

import {
  useChatConversationsQuery,
  useChatMessagesQuery,
} from "../../-hooks/use-chat-history";
import { ScrollArea } from "@training-ia/ui/components/ui/scroll-area";

import { ChatHistoryEmpty } from "./component/chat-history-empty";
import { ChatHistoryError } from "./component/chat-history-error";
import { ChatHistoryHeader } from "./component/chat-history-header";
import {
  ChatHistorySkeleton,
  ChatMessagesSkeleton,
} from "./component/chat-history-skeleton";
import { ChatHistoryPagination } from "./component/chat-history-pagination";
import { ConversationList } from "./component/conversation-list";
import { MessageBubble } from "./component/message-bubble";
import { getOriginLabel } from "./helpers/chat-history-formatters";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

export function ChatHistory() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { conversationId } = botDetailsRouteApi.useSearch();
  const navigate = useNavigate();
  const [conversationPage, setConversationPage] = useState(1);
  const [messagePage, setMessagePage] = useState(1);
  const conversationsQuery = useChatConversationsQuery(
    orgSlug,
    botSlug,
    conversationPage,
  );
  const messagesQuery = useChatMessagesQuery(
    orgSlug,
    botSlug,
    conversationId,
    messagePage,
  );
  const conversations = conversationsQuery.data?.conversations ?? [];
  const selectedConversation = conversations.find(
    (conversation) => conversation.id === conversationId,
  );
  const handleConversationChange = useCallback(
    async (nextConversationId: string | undefined) => {
      await navigate({
        params: { botSlug, orgSlug },
        replace: true,
        search: (previous) => ({
          ...previous,
          conversationId: nextConversationId,
          tab: "history",
        }),
        to: "/org/$orgSlug/bots/$botSlug",
      });
    },
    [botSlug, navigate, orgSlug],
  );

  useEffect(() => {
    setConversationPage(1);
  }, [botSlug, orgSlug]);

  useEffect(() => {
    setMessagePage(1);
  }, [conversationId]);

  useEffect(() => {
    if (!conversationsQuery.isSuccess) return;

    if (conversations.length === 0) {
      if (conversationId) void handleConversationChange(undefined);
      return;
    }

    if (!conversationId) {
      void handleConversationChange(conversations[0].id);
    }
  }, [
    conversationId,
    conversations,
    conversationsQuery.isSuccess,
    handleConversationChange,
  ]);

  if (conversationsQuery.isPending) {
    return <ChatHistorySkeleton />;
  }

  return (
    <div className="grid h-[min(40rem,calc(100dvh-16rem))] min-h-0 w-full min-w-0 grid-cols-1 grid-rows-[minmax(10rem,35%)_minmax(0,1fr)] overflow-hidden rounded-lg border bg-card md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <aside className="flex min-h-0 min-w-0 flex-col border-b md:border-b-0 md:border-r">
        {conversationsQuery.isError ? (
          <>
            <ChatHistoryHeader totalItems={0} />
            <ChatHistoryError
              onRetry={() => void conversationsQuery.refetch()}
            />
          </>
        ) : (
          <>
            <ChatHistoryHeader
              totalItems={conversationsQuery.data.pagination.totalItems}
            />
            <ScrollArea className="min-h-0 flex-1">
              {conversations.length === 0 ? (
                <ChatHistoryEmpty mode="conversations" />
              ) : (
                <ConversationList
                  conversationId={conversationId}
                  conversations={conversations}
                  onConversationChange={handleConversationChange}
                />
              )}
            </ScrollArea>
            {conversations.length > 0 && (
              <ChatHistoryPagination
                onPageChange={setConversationPage}
                pagination={conversationsQuery.data.pagination}
              />
            )}
          </>
        )}
      </aside>

      <section className="flex min-h-0 min-w-0 flex-col bg-muted/20">
        <div className="flex h-14 shrink-0 items-center gap-3 border-b bg-background px-3 sm:h-16 sm:px-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Globe2Icon aria-hidden="true" className="size-4" />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold">
              {selectedConversation
                ? getOriginLabel(selectedConversation.origin)
                : conversationId
                  ? `Conversa ${conversationId.slice(0, 8)}`
                  : "Conversa selecionada"}
            </h2>
            <p className="truncate text-xs text-muted-foreground">
              {selectedConversation
                ? `${selectedConversation.userMessageCount} ${selectedConversation.userMessageCount === 1 ? "mensagem do usuário" : "mensagens do usuário"}`
                : "Histórico somente leitura"}
            </p>
          </div>
        </div>

        {!conversationId ? (
          <ChatHistoryEmpty mode="selection" />
        ) : messagesQuery.isPending ? (
          <ChatMessagesSkeleton />
        ) : messagesQuery.isError ? (
          <ChatHistoryError
            message="Não foi possível carregar as mensagens desta conversa."
            onRetry={() => void messagesQuery.refetch()}
          />
        ) : messagesQuery.data.messages.length === 0 ? (
          <ChatHistoryEmpty mode="messages" />
        ) : (
          <ScrollArea className="min-h-0 flex-1">
            <div className="flex min-h-full flex-col gap-3 p-3 sm:gap-4 sm:p-5">
              {messagesQuery.data.messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
            </div>
          </ScrollArea>
        )}

        {conversationId &&
          messagesQuery.isSuccess &&
          messagesQuery.data.messages.length > 0 && (
            <ChatHistoryPagination
              onPageChange={setMessagePage}
              pagination={messagesQuery.data.pagination}
            />
          )}
      </section>
    </div>
  );
}
