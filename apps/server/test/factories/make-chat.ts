import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  ChatConversation,
  type ChatConversationProps,
} from '../../src/domain/enterprise/entities/chat-conversation';
import {
  ChatMessage,
  type ChatMessageProps,
} from '../../src/domain/enterprise/entities/chat-message';
import { PrismaChatMapper } from '../../src/infra/database/prisma/mappers/prisma-chat-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

type ChatMessageFactoryInput = Partial<ChatMessageProps> & {
  id?: UniqueEntityId;
};

export function makeChatConversation(
  override: Partial<ChatConversationProps> = {},
  id?: UniqueEntityId,
) {
  const createdAt = override.createdAt ?? new Date();

  return ChatConversation.create(
    {
      deploymentId: new UniqueEntityId(),
      origin: 'https://e2e.example.com',
      userMessageCount: 0,
      lastMessageAt: createdAt,
      createdAt,
      updatedAt: null,
      ...override,
    },
    id,
  );
}

export function makeChatMessage(
  override: ChatMessageFactoryInput = {},
  id?: UniqueEntityId,
) {
  const { id: overrideId, ...message } = override;

  return ChatMessage.create(
    {
      conversationId: new UniqueEntityId(),
      clientMessageId: null,
      role: 'USER',
      status: 'COMPLETED',
      content: 'Mensagem de teste',
      context: null,
      model: null,
      inputTokens: null,
      outputTokens: null,
      errorCode: null,
      errorMessage: null,
      createdAt: new Date(),
      updatedAt: null,
      ...message,
    },
    id ?? overrideId ?? new UniqueEntityId(randomUUID()),
  );
}

@Injectable()
export class ChatConversationFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaChatConversation(
    data: Partial<ChatConversationProps> = {},
    id?: UniqueEntityId,
  ): Promise<ChatConversation> {
    const conversation = makeChatConversation(data, id);

    await this.prisma.chatConversation.create({
      data: PrismaChatMapper.conversationToPrismaCreate({
        id: conversation.id.toString(),
        deploymentId: conversation.deploymentId.toString(),
        origin: conversation.origin,
        userMessageCount: conversation.userMessageCount,
        lastMessageAt: conversation.lastMessageAt,
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt ?? undefined,
      }),
    });

    return conversation;
  }
}

@Injectable()
export class ChatMessageFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaChatMessage(
    data: Partial<ChatMessageProps> = {},
    id?: UniqueEntityId,
  ): Promise<ChatMessage> {
    const message = makeChatMessage(data, id);

    await this.prisma.chatMessage.create({
      data: PrismaChatMapper.messageToPrismaCreate({
        id: message.id.toString(),
        conversationId: message.conversationId.toString(),
        clientMessageId: message.clientMessageId ?? undefined,
        role: message.role,
        status: message.status,
        content: message.content,
        context: message.context ?? undefined,
        model: message.model ?? undefined,
        inputTokens: message.inputTokens ?? undefined,
        outputTokens: message.outputTokens ?? undefined,
        errorCode: message.errorCode ?? undefined,
        errorMessage: message.errorMessage ?? undefined,
        createdAt: message.createdAt,
        updatedAt: message.updatedAt ?? undefined,
      }),
    });

    return message;
  }

  async makePrismaChatMessages(
    data: Array<ChatMessageFactoryInput>,
  ): Promise<ChatMessage[]> {
    const messages = data.map((item) => makeChatMessage(item, item.id));

    await this.prisma.chatMessage.createMany({
      data: messages.map((message) =>
        PrismaChatMapper.messageToPrismaCreate({
          id: message.id.toString(),
          conversationId: message.conversationId.toString(),
          clientMessageId: message.clientMessageId ?? undefined,
          role: message.role,
          status: message.status,
          content: message.content,
          context: message.context ?? undefined,
          model: message.model ?? undefined,
          inputTokens: message.inputTokens ?? undefined,
          outputTokens: message.outputTokens ?? undefined,
          errorCode: message.errorCode ?? undefined,
          errorMessage: message.errorMessage ?? undefined,
          createdAt: message.createdAt,
          updatedAt: message.updatedAt ?? undefined,
        }),
      ),
    });

    return messages;
  }
}
