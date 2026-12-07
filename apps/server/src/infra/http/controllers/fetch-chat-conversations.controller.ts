import { FetchChatConversationsUseCase } from '@/domain/application/use-cases/fetch-chat-conversations';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ChatConversationPresenter } from '@/infra/http/presenters/chat-conversation-presenter';
import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { z } from 'zod';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const fetchChatConversationsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(30),
});
type FetchChatConversationsQuery = z.infer<
  typeof fetchChatConversationsQuerySchema
>;
const queryValidationPipe = new ZodValidationPipe(
  fetchChatConversationsQuerySchema,
);

@Controller('organization/:orgSlug/bots/:botSlug/conversations')
@UseGuards(OrganizationGuard)
export class FetchChatConversationsController {
  constructor(
    private readonly fetchChatConversations: FetchChatConversationsUseCase,
  ) {}

  @Get()
  async handle(
    @Param('botSlug') botSlug: string,
    @Query(queryValidationPipe) query: FetchChatConversationsQuery,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const result = await this.fetchChatConversations.execute({
      orgId: organizationMember.orgId,
      botSlug,
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
      },
    });

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }

    return {
      conversations: result.value.items.map(
        ChatConversationPresenter.toHTTP,
      ),
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        totalItems: result.value.totalItems,
      },
    };
  }
}
