import type {
  ChatMessage,
  ChatPageContext,
} from '@/domain/enterprise/entities/chat-message';
import type { ChatConversation } from '@/domain/enterprise/entities/chat-conversation';
import type {
  PaginationParams,
  PaginationResult,
} from '@/core/repositories/pagination-params';

export interface CreateChatTurnInput {
  organizationId?: string;
  monthlyMessageLimit?: number;
  botId: string;
  deploymentId: string;
  conversationId?: string;
  origin: string;
  clientMessageId: string;
  content: string;
  context?: ChatPageContext;
  initialMessage: string;
  maxMessagesPerDay: number | null;
  maxUserMessagesPerConversation: number | null;
}

export interface CreatedChatTurn {
  conversation: ChatConversation;
  initialAssistantMessage: ChatMessage | null;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
}

export interface ChatConversationSummary {
  conversation: ChatConversation;
  lastMessage: ChatMessage | null;
}

export interface CompleteAssistantInput {
  assistantMessageId: string;
  content: string;
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  citations: Array<{
    documentId: string;
    chunkId: string;
    documentName: string;
    excerpt: string;
    position: number;
    score: number;
  }>;
}

export abstract class ChatRepository {
  abstract findConversationByIdAndDeploymentId(
    id: string,
    deploymentId: string,
  ): Promise<ChatConversation | null>;
  abstract findMessageByIdAndConversationId(
    id: string,
    conversationId: string,
  ): Promise<ChatMessage | null>;
  abstract findMessageByClientMessageId(
    clientMessageId: string,
  ): Promise<ChatMessage | null>;
  abstract findManyConversationSummariesByDeploymentId(
    deploymentId: string,
    params: PaginationParams,
  ): Promise<PaginationResult<ChatConversationSummary>>;
  abstract findManyMessagesByConversationId(
    conversationId: string,
    params: PaginationParams,
  ): Promise<PaginationResult<ChatMessage>>;
  abstract hasActiveAssistant(conversationId: string): Promise<boolean>;
  abstract createTurn(input: CreateChatTurnInput): Promise<CreatedChatTurn>;
  abstract findRecentCompletedMessages(
    conversationId: string,
    excludedMessageId: string,
    limit: number,
  ): Promise<ChatMessage[]>;
  abstract markAssistantStreaming(assistantMessageId: string): Promise<void>;
  abstract completeAssistant(input: CompleteAssistantInput): Promise<void>;
  abstract failAssistant(
    assistantMessageId: string,
    code: string,
    message: string,
  ): Promise<void>;
}
