import { queryOptions, useQuery } from "@tanstack/react-query";

import {
  fetchChatConversations,
  type ChatHistoryPageParams,
} from "@/api/bots/fetch-chat-conversations";
import { fetchChatMessages } from "@/api/bots/fetch-chat-messages";

export const CHAT_HISTORY_CONVERSATIONS_PAGE_SIZE = 30;
export const CHAT_HISTORY_MESSAGES_PAGE_SIZE = 100;

export const chatConversationsQueryKey = (
  orgSlug: string,
  botSlug: string,
  page: number,
) => ["chat-conversations", orgSlug, botSlug, page] as const;

export const chatMessagesQueryKey = (
  orgSlug: string,
  botSlug: string,
  conversationId: string,
  page: number,
) => ["chat-messages", orgSlug, botSlug, conversationId, page] as const;

export function chatConversationsQueryOptions(
  orgSlug: string,
  botSlug: string,
  page: number,
) {
  const params: ChatHistoryPageParams = {
    page,
    pageSize: CHAT_HISTORY_CONVERSATIONS_PAGE_SIZE,
  };

  return queryOptions({
    queryKey: chatConversationsQueryKey(orgSlug, botSlug, page),
    queryFn: () => fetchChatConversations(orgSlug, botSlug, params),
  });
}

export function chatMessagesQueryOptions(
  orgSlug: string,
  botSlug: string,
  conversationId: string,
  page: number,
) {
  const params: ChatHistoryPageParams = {
    page,
    pageSize: CHAT_HISTORY_MESSAGES_PAGE_SIZE,
  };

  return queryOptions({
    queryKey: chatMessagesQueryKey(orgSlug, botSlug, conversationId, page),
    queryFn: () => fetchChatMessages(orgSlug, botSlug, conversationId, params),
    enabled: conversationId.length > 0,
  });
}

export function useChatConversationsQuery(
  orgSlug: string,
  botSlug: string,
  page: number,
) {
  return useQuery(chatConversationsQueryOptions(orgSlug, botSlug, page));
}

export function useChatMessagesQuery(
  orgSlug: string,
  botSlug: string,
  conversationId: string | undefined,
  page: number,
) {
  return useQuery(
    chatMessagesQueryOptions(orgSlug, botSlug, conversationId ?? "", page),
  );
}
