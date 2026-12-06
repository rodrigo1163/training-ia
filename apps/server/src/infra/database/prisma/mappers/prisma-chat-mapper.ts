import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ChatConversation } from '@/domain/enterprise/entities/chat-conversation';
import {
  ChatMessage,
  type ChatPageContext,
} from '@/domain/enterprise/entities/chat-message';
import type { ChatConversationSummary } from '@/domain/application/repositories/chat-repository';
import type {
  ChatConversation as PrismaChatConversation,
  ChatMessage as PrismaChatMessage,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

export class PrismaChatMapper {
  static conversationToDomain(raw: PrismaChatConversation): ChatConversation {
    return ChatConversation.create(
      {
        deploymentId: new UniqueEntityId(raw.deploymentId),
        origin: raw.origin,
        userMessageCount: raw.userMessageCount,
        lastMessageAt: raw.lastMessageAt,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static messageToDomain(raw: PrismaChatMessage): ChatMessage {
    return ChatMessage.create(
      {
        conversationId: new UniqueEntityId(raw.conversationId),
        clientMessageId: raw.clientMessageId,
        role: raw.role,
        status: raw.status,
        content: raw.content,
        context: raw.context as ChatPageContext | null,
        model: raw.model,
        inputTokens: raw.inputTokens,
        outputTokens: raw.outputTokens,
        errorCode: raw.errorCode,
        errorMessage: raw.errorMessage,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static conversationSummaryToDomain(
    raw: PrismaChatConversation & { messages: PrismaChatMessage[] },
  ): ChatConversationSummary {
    return {
      conversation: PrismaChatMapper.conversationToDomain(raw),
      lastMessage: raw.messages[0]
        ? PrismaChatMapper.messageToDomain(raw.messages[0])
        : null,
    };
  }

  static conversationToPrismaCreate(input: {
    id: string;
    deploymentId: string;
    origin: string;
    userMessageCount: number;
    lastMessageAt: Date;
    createdAt?: Date;
    updatedAt?: Date;
  }): Prisma.ChatConversationUncheckedCreateInput {
    return input;
  }

  static conversationToPrismaUpdate(input: {
    userMessageCount: { increment: number };
    lastMessageAt: Date;
  }): Prisma.ChatConversationUncheckedUpdateInput {
    return input;
  }

  static messageToPrismaCreate(input: {
    id: string;
    conversationId: string;
    clientMessageId?: string;
    role: 'USER' | 'ASSISTANT';
    status: 'PENDING' | 'STREAMING' | 'COMPLETED' | 'FAILED';
    content: string;
    context?: unknown;
    model?: string;
    inputTokens?: number;
    outputTokens?: number;
    errorCode?: string;
    errorMessage?: string;
    createdAt?: Date;
    updatedAt?: Date;
  }): Prisma.ChatMessageUncheckedCreateInput {
    return {
      id: input.id,
      conversationId: input.conversationId,
      clientMessageId: input.clientMessageId,
      role: input.role,
      status: input.status,
      content: input.content,
      context: input.context
        ? (input.context as Prisma.InputJsonValue)
        : undefined,
      model: input.model,
      inputTokens: input.inputTokens,
      outputTokens: input.outputTokens,
      errorCode: input.errorCode,
      errorMessage: input.errorMessage,
      createdAt: input.createdAt,
      updatedAt: input.updatedAt,
    };
  }

  static messageToPrismaUpdate(input: {
    status?: 'PENDING' | 'STREAMING' | 'COMPLETED' | 'FAILED';
    content?: string;
    model?: string;
    inputTokens?: number;
    outputTokens?: number;
    errorCode?: string;
    errorMessage?: string;
  }): Prisma.ChatMessageUncheckedUpdateInput {
    return input;
  }

  static citationToPrismaCreate(input: {
    id: string;
    messageId: string;
    documentId: string;
    chunkId: string;
    documentName: string;
    excerpt: string;
    position: number;
    score: number;
  }): Prisma.ChatMessageCitationUncheckedCreateInput {
    return input;
  }
}
