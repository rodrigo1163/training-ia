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
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { EditBotSettingsUseCase } from '@/domain/application/use-cases/edit-bot-settings';

const settingsSchema = z
  .object({
    maxMessagesPerDay: z
      .number()
      .int()
      .min(1)
      .max(MAX_BOT_MESSAGE_LIMIT)
      .nullable()
      .optional(),
    maxUserMessagesPerConversation: z
      .number()
      .int()
      .min(1)
      .max(MAX_BOT_MESSAGE_LIMIT)
      .nullable()
      .optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'É necessário informar pelo menos um limite.',
  });

type SettingsBody = z.infer<typeof settingsSchema>;
const bodyValidationPipe = new ZodValidationPipe(settingsSchema);

@Controller('organization/:orgSlug/bots/:botSlug/settings')
@UseGuards(OrganizationGuard)
export class EditBotSettingsController {
  constructor(private readonly editSettings: EditBotSettingsUseCase) {}

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Body(bodyValidationPipe) body: SettingsBody,
    @OrganizationMemberContext() member: OrganizationMember,
  ): Promise<void> {
    const result = await this.editSettings.execute({
      botSlug,
      orgId: member.orgId,
      ...body,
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
