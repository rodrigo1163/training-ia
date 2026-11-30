import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type {
  PaginationParams,
  PaginationResult,
} from '@/core/repositories/pagination-params';
import type { ChatConversationSummary } from '../repositories/chat-repository';
import { BotDeploymentRepository } from '../repositories/bot-deployment-repository';
import { BotRepository } from '../repositories/bot-repository';
import { ChatRepository } from '../repositories/chat-repository';
import type { OrganizationMember } from '../../enterprise/entities/organization-member';

interface FetchChatConversationsRequest {
  organizationMember: OrganizationMember;
  botSlug: string;
  pagination: PaginationParams;
}

type FetchChatConversationsResponse = Either<
  ResourceNotFoundError,
  PaginationResult<ChatConversationSummary>
>;

@Injectable()
export class FetchChatConversationsUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly deployments: BotDeploymentRepository,
    private readonly chats: ChatRepository,
  ) {}

  async execute({
    organizationMember,
    botSlug,
    pagination,
  }: FetchChatConversationsRequest): Promise<FetchChatConversationsResponse> {
    const bot = await this.bots.findBySlugAndOrgId(
      botSlug,
      organizationMember.orgId.toString(),
    );

    if (!bot) return left(new ResourceNotFoundError());

    const deployment = await this.deployments.findByBotId(bot.id.toString());

    if (!deployment) {
      return right({ items: [], totalItems: 0 });
    }

    return right(
      await this.chats.findManyConversationSummariesByDeploymentId(
        deployment.id.toString(),
        pagination,
      ),
    );
  }
}
