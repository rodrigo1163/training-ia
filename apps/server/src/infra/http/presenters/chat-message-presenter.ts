import type { ChatMessage } from '@/domain/enterprise/entities/chat-message';

export class ChatMessagePresenter {
  static toHTTP(message: ChatMessage) {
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
}
