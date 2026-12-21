import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type {
  PaginationParams,
  PaginationResult,
} from '@/core/repositories/pagination-params';
import type { ChatMessage } from '../../enterprise/entities/chat-message';
import { BotDeploymentRepository } from '../repositories/bot-deployment-repository';
import { BotRepository } from '../repositories/bot-repository';
import { ChatRepository } from '../repositories/chat-repository';

interface FetchChatMessagesRequest {
  orgId: UniqueEntityId;
  botSlug: string;
  conversationId: string;
  pagination: PaginationParams;
}

type FetchChatMessagesResponse = Either<
  ResourceNotFoundError,
  PaginationResult<ChatMessage>
>;

@Injectable()
export class FetchChatMessagesUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly deployments: BotDeploymentRepository,
    private readonly chats: ChatRepository,
  ) {}

  async execute({
    orgId,
    botSlug,
    conversationId,
    pagination: { page, pageSize },
  }: FetchChatMessagesRequest): Promise<FetchChatMessagesResponse> {
    const bot = await this.bots.findBySlugAndOrgId(
      botSlug,
      orgId.toString(),
    );

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const deployment = await this.deployments.findByBotId(bot.id.toString());

    if (!deployment) {
      return left(new ResourceNotFoundError());
    }

    const conversation = await this.chats.findConversationByIdAndDeploymentId(
      conversationId,
      deployment.id.toString(),
    );

    if (!conversation) {
      return left(new ResourceNotFoundError());
    }

    const messages = await this.chats.findManyMessagesByConversationId(
      conversation.id.toString(),
      { page, pageSize },
    );

    return right(messages);
  }
}
