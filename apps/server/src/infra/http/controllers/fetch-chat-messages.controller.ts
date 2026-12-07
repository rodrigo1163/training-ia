import { FetchChatMessagesUseCase } from '@/domain/application/use-cases/fetch-chat-messages';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ChatMessagePresenter } from '@/infra/http/presenters/chat-message-presenter';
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

const fetchChatMessagesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(100),
});
type FetchChatMessagesQuery = z.infer<typeof fetchChatMessagesQuerySchema>;
const queryValidationPipe = new ZodValidationPipe(fetchChatMessagesQuerySchema);

@Controller(
  'organization/:orgSlug/bots/:botSlug/conversations/:conversationId/messages',
)
@UseGuards(OrganizationGuard)
export class FetchChatMessagesController {
  constructor(private readonly fetchChatMessages: FetchChatMessagesUseCase) {}

  @Get()
  async handle(
    @Param('botSlug') botSlug: string,
    @Param('conversationId') conversationId: string,
    @Query(queryValidationPipe) query: FetchChatMessagesQuery,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const result = await this.fetchChatMessages.execute({
      orgId: organizationMember.orgId,
      botSlug,
      conversationId,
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
      messages: result.value.items.map(ChatMessagePresenter.toHTTP),
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        totalItems: result.value.totalItems,
      },
    };
  }
}
