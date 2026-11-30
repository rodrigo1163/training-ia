import { env } from "@/env";

import type {
  ChatHistoryMessage,
  ChatHistoryMessagesResponse,
  ChatHistoryPagination,
} from "./types";
import type { ChatHistoryPageParams } from "./fetch-chat-conversations";

function isPagination(value: unknown): value is ChatHistoryPagination {
  if (!value || typeof value !== "object") return false;

  const pagination = value as Record<string, unknown>;
  return (
    typeof pagination.page === "number" &&
    typeof pagination.pageSize === "number" &&
    typeof pagination.totalItems === "number"
  );
}

function isMessage(value: unknown): value is ChatHistoryMessage {
  if (!value || typeof value !== "object") return false;

  const message = value as Record<string, unknown>;
  return (
    typeof message.id === "string" &&
    typeof message.conversationId === "string" &&
    (message.role === "USER" || message.role === "ASSISTANT") &&
    (message.status === "PENDING" ||
      message.status === "STREAMING" ||
      message.status === "COMPLETED" ||
      message.status === "FAILED") &&
    typeof message.content === "string" &&
    (message.model === null || typeof message.model === "string") &&
    (message.errorCode === null || typeof message.errorCode === "string") &&
    (message.errorMessage === null ||
      typeof message.errorMessage === "string") &&
    typeof message.createdAt === "string" &&
    (message.updatedAt === null || typeof message.updatedAt === "string")
  );
}

export async function fetchChatMessages(
  orgSlug: string,
  botSlug: string,
  conversationId: string,
  params: ChatHistoryPageParams,
): Promise<ChatHistoryMessagesResponse> {
  const searchParams = new URLSearchParams({
    page: String(params.page),
    pageSize: String(params.pageSize),
  });
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/conversations/${encodeURIComponent(conversationId)}/messages?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar as mensagens da conversa.");
  }

  const payload =
    (await response.json()) as Partial<ChatHistoryMessagesResponse>;

  if (
    !Array.isArray(payload.messages) ||
    !payload.messages.every(isMessage) ||
    !isPagination(payload.pagination)
  ) {
    throw new Error("O servidor retornou mensagens de conversa inválidas.");
  }

  return {
    messages: payload.messages,
    pagination: payload.pagination,
  };
}
