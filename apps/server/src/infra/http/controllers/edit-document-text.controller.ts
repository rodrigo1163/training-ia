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
import { z } from 'zod';
import { EditDocumentTextUseCase } from '@/domain/application/use-cases/edit-document-text';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const editDocumentTextBodySchema = z.object({
  markdown: z.string(),
});
type EditDocumentTextBody = z.infer<typeof editDocumentTextBodySchema>;
const bodyValidationPipe = new ZodValidationPipe(editDocumentTextBodySchema);

@Controller('organization/:orgSlug/bots/:botSlug/data')
@UseGuards(OrganizationGuard)
export class EditDocumentTextController {
  constructor(private readonly editDocumentText: EditDocumentTextUseCase) {}

  @Patch(':documentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Param('documentId') documentId: string,
    @Body(bodyValidationPipe) body: EditDocumentTextBody,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const { markdown } = body;
    const { orgId } = organizationMember;

    const result = await this.editDocumentText.execute({
      orgId,
      botSlug,
      documentId,
      markdown,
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
