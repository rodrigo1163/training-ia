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
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { EditBotKnowledgeDescriptionSettingUseCase } from '@/domain/application/use-cases/edit-bot-knowledge-description-setting';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const bodySchema = z
  .object({ autoUpdateKnowledgeDescription: z.boolean() })
  .strict();
const bodyValidationPipe = new ZodValidationPipe(bodySchema);

@Controller(
  'organization/:orgSlug/bots/:botSlug/settings/knowledge-description',
)
@UseGuards(OrganizationGuard)
export class EditBotKnowledgeDescriptionSettingController {
  constructor(
    private readonly editSetting: EditBotKnowledgeDescriptionSettingUseCase,
  ) {}

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Body(bodyValidationPipe) body: z.infer<typeof bodySchema>,
    @OrganizationMemberContext() member: OrganizationMember,
  ): Promise<void> {
    const result = await this.editSetting.execute({
      botSlug,
      orgId: member.orgId,
      ...body,
    });
    if (result.isLeft()) {
      const error = result.value;
      if (error.constructor === ResourceNotFoundError)
        throw new NotFoundException(error.message);
      throw new BadRequestException(error.message);
    }
  }
}
