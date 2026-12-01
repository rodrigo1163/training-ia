import { useEffect, useState } from "react";
import {
  BotIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Globe2Icon,
  UserIcon,
} from "lucide-react";

import type {
  ChatHistoryConversation,
  ChatHistoryMessage,
  ChatHistoryPagination,
} from "@/api/bots/types";
import {
  useChatConversationsQuery,
  useChatMessagesQuery,
} from "../../-hooks/use-chat-history";
import { Button } from "@training-ia/ui/components/ui/button";
import { ScrollArea } from "@training-ia/ui/components/ui/scroll-area";

import { ChatHistoryEmpty } from "./chat-history-empty";
import { ChatHistoryError } from "./chat-history-error";
import { ChatMarkdown } from "./chat-markdown";
import {
  ChatHistorySkeleton,
  ChatMessagesSkeleton,
} from "./chat-history-skeleton";

type ChatHistoryProps = {
  orgSlug: string;
  botSlug: string;
  conversationId?: string;
  onConversationChange: (conversationId: string | undefined) => void;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(value));
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function getOriginLabel(origin: string) {
  try {
    return new URL(origin).hostname;
  } catch {
    return origin;
  }
}

function Pagination({
  pagination,
  onPageChange,
}: {
  pagination: ChatHistoryPagination;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(
    1,
    Math.ceil(pagination.totalItems / pagination.pageSize),
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-xs text-muted-foreground">
      <span className="shrink-0">
        {pagination.totalItems} {pagination.totalItems === 1 ? "item" : "itens"}
      </span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            aria-label="Página anterior"
            disabled={pagination.page === 1}
            onClick={() => onPageChange(pagination.page - 1)}
            size="icon-xs"
            type="button"
            variant="ghost"
          >
            <ChevronLeftIcon aria-hidden="true" />
          </Button>
          <span className="min-w-10 text-center">
            {pagination.page}/{totalPages}
          </span>
          <Button
            aria-label="Próxima página"
            disabled={pagination.page === totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
            size="icon-xs"
            type="button"
            variant="ghost"
          >
            <ChevronRightIcon aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
}

function ConversationItem({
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

function MessageBubble({ message }: { message: ChatHistoryMessage }) {
  const isUser = message.role === "USER";
  const content =
    message.content.trim() ||
    (message.status === "FAILED"
      ? (message.errorMessage ?? "Não foi possível gerar a resposta.")
      : message.status === "PENDING" || message.status === "STREAMING"
        ? "Gerando resposta..."
        : "Sem conteúdo");

  return (
    <div
      className={`flex min-w-0 gap-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <BotIcon aria-hidden="true" className="size-3.5" />
        </span>
      )}
      <div
        className={`max-w-[82%] rounded-2xl px-3 py-2 text-sm shadow-xs sm:px-4 sm:py-2.5 ${
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted"
        } ${message.status === "FAILED" ? "border border-destructive/40" : ""}`}
      >
        <ChatMarkdown content={content} />
        <span
          className={`mt-1 block text-[10px] ${
            isUser ? "text-primary-foreground/70" : "text-muted-foreground"
          }`}
        >
          {formatTime(message.createdAt)}
        </span>
      </div>
      {isUser && (
        <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <UserIcon aria-hidden="true" className="size-3.5" />
        </span>
      )}
    </div>
  );
}

function ConversationList({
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

function ChatHistoryHeader({ totalItems }: { totalItems: number }) {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between border-b px-3 sm:h-16 sm:px-4">
      <div>
        <h2 className="text-sm font-semibold">Histórico</h2>
        <p className="text-xs text-muted-foreground">Conversas recentes</p>
      </div>
      <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
        {totalItems}
      </span>
    </div>
  );
}

export function ChatHistory({
  orgSlug,
  botSlug,
  conversationId,
  onConversationChange,
}: ChatHistoryProps) {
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

  useEffect(() => {
    setConversationPage(1);
  }, [botSlug, orgSlug]);

  useEffect(() => {
    setMessagePage(1);
  }, [conversationId]);

  useEffect(() => {
    if (!conversationsQuery.isSuccess) return;

    if (conversations.length === 0) {
      if (conversationId) onConversationChange(undefined);
      return;
    }

    if (!conversationId) {
      onConversationChange(conversations[0].id);
    }
  }, [
    conversationId,
    conversations,
    conversationsQuery.isSuccess,
    onConversationChange,
  ]);

  if (conversationsQuery.isPending) {
    return <ChatHistorySkeleton />;
  }

  return (
    <div className="grid min-h-[34rem] min-w-0 flex-1 grid-cols-1 grid-rows-[14rem_minmax(0,1fr)] overflow-hidden rounded-lg border bg-card md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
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
            <ScrollArea className="min-h-0 min-w-0 flex-1">
              {conversations.length === 0 ? (
                <ChatHistoryEmpty mode="conversations" />
              ) : (
                <ConversationList
                  conversationId={conversationId}
                  conversations={conversations}
                  onConversationChange={onConversationChange}
                />
              )}
            </ScrollArea>
            {conversations.length > 0 && (
              <Pagination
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
            <Pagination
              onPageChange={setMessagePage}
              pagination={messagesQuery.data.pagination}
            />
          )}
      </section>
    </div>
  );
}
