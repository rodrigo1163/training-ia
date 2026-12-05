import type { ChatConversationSummary } from '@/domain/application/repositories/chat-repository';
import { ChatMessagePresenter } from './chat-message-presenter';

export class ChatConversationPresenter {
  static toHTTP(summary: ChatConversationSummary) {
    const conversation = summary.conversation;

    return {
      id: conversation.id.toString(),
      origin: conversation.origin,
      userMessageCount: conversation.userMessageCount,
      lastMessageAt: conversation.lastMessageAt.toISOString(),
      createdAt: conversation.createdAt.toISOString(),
      updatedAt: conversation.updatedAt?.toISOString() ?? null,
      lastMessage: summary.lastMessage
        ? ChatMessagePresenter.toHTTP(summary.lastMessage)
        : null,
    };
  }
}
