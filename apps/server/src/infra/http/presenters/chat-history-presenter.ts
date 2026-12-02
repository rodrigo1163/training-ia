import type { ChatConversationSummary } from '@/domain/application/repositories/chat-repository';
import type { ChatMessage } from '@/domain/enterprise/entities/chat-message';

export class ChatHistoryPresenter {
  static messageToHTTP(message: ChatMessage) {
    return {
      id: message.id.toString(),
      conversationId: message.conversationId.toString(),
      role: message.role,
      status: message.status,
      content: message.content,
      model: message.model,
      errorCode: message.errorCode,
      errorMessage: message.errorMessage,
      createdAt: message.createdAt.toISOString(),
      updatedAt: message.updatedAt?.toISOString() ?? null,
    };
  }

  static conversationToHTTP(summary: ChatConversationSummary) {
    const conversation = summary.conversation;

    return {
      id: conversation.id.toString(),
      origin: conversation.origin,
      userMessageCount: conversation.userMessageCount,
      lastMessageAt: conversation.lastMessageAt.toISOString(),
      createdAt: conversation.createdAt.toISOString(),
      updatedAt: conversation.updatedAt?.toISOString() ?? null,
      lastMessage: summary.lastMessage
        ? ChatHistoryPresenter.messageToHTTP(summary.lastMessage)
        : null,
    };
  }
}
