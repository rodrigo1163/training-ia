import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import z from 'zod';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { MAX_BOT_MESSAGE_LIMIT } from '@/domain/enterprise/entities/bot';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { EditBotMaxUserMessagesPerConversationUseCase } from '@/domain/application/use-cases/edit-bot-max-user-messages-per-conversation';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const bodySchema = z
  .object({
    value: z.number().int().min(1).max(MAX_BOT_MESSAGE_LIMIT).nullable(),
  })
  .strict();

type Body = z.infer<typeof bodySchema>;
const bodyValidationPipe = new ZodValidationPipe(bodySchema);

@Controller(
  'organization/:orgSlug/bots/:botSlug/settings/max-user-messages-per-conversation',
)
@UseGuards(OrganizationGuard)
export class EditBotMaxUserMessagesPerConversationController {
  constructor(
    private readonly editMaxUserMessagesPerConversation: EditBotMaxUserMessagesPerConversationUseCase,
  ) {}

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Body(bodyValidationPipe) body: Body,
    @OrganizationMemberContext() member: OrganizationMember,
  ): Promise<void> {
    const result = await this.editMaxUserMessagesPerConversation.execute({
      botSlug,
      orgId: member.orgId,
      value: body.value,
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
  }
}
