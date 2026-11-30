import { env } from "@/env";

import type {
  ChatHistoryConversation,
  ChatHistoryConversationsResponse,
  ChatHistoryPagination,
} from "./types";

export type ChatHistoryPageParams = {
  page: number;
  pageSize: number;
};

function isPagination(value: unknown): value is ChatHistoryPagination {
  if (!value || typeof value !== "object") return false;

  const pagination = value as Record<string, unknown>;
  return (
    typeof pagination.page === "number" &&
    typeof pagination.pageSize === "number" &&
    typeof pagination.totalItems === "number"
  );
}

function isConversation(value: unknown): value is ChatHistoryConversation {
  if (!value || typeof value !== "object") return false;

  const conversation = value as Record<string, unknown>;
  return (
    typeof conversation.id === "string" &&
    typeof conversation.origin === "string" &&
    typeof conversation.userMessageCount === "number" &&
    typeof conversation.lastMessageAt === "string" &&
    typeof conversation.createdAt === "string" &&
    (conversation.updatedAt === null ||
      typeof conversation.updatedAt === "string") &&
    (conversation.lastMessage === null ||
      (typeof conversation.lastMessage === "object" &&
        conversation.lastMessage !== null))
  );
}

export async function fetchChatConversations(
  orgSlug: string,
  botSlug: string,
  params: ChatHistoryPageParams,
): Promise<ChatHistoryConversationsResponse> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
  });
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/conversations?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar o histórico de conversas.");
  }

  const payload =
    (await response.json()) as Partial<ChatHistoryConversationsResponse>;

  if (
    !Array.isArray(payload.conversations) ||
    !payload.conversations.every(isConversation) ||
    !isPagination(payload.pagination)
  ) {
    throw new Error("O servidor retornou um histórico de conversas inválido.");
  }

  return {
    conversations: payload.conversations,
    pagination: payload.pagination,
  };
}
