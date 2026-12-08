import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { GetDocumentDetailsUseCase } from '@/domain/application/use-cases/get-document-details';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { DocumentDetailsPresenter } from '@/infra/http/presenters/document-details-presenter';

@Controller('organization/:orgSlug/bots/:botSlug/fetch-data')
@UseGuards(OrganizationGuard)
export class GetDocumentDetailsController {
  constructor(
    private readonly getDocumentDetails: GetDocumentDetailsUseCase,
  ) {}

  @Get(':documentId')
  async handle(
    @Param('orgSlug') orgSlug: string,
    @Param('botSlug') botSlug: string,
    @Param('documentId') documentId: string,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const { orgId } = organizationMember;

    const result = await this.getDocumentDetails.execute({
      orgId,
      botSlug,
      documentId,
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

    const fileUrl = `/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/fetch-data/${encodeURIComponent(documentId)}/file`;

    return {
      document: DocumentDetailsPresenter.toHTTP(
        result.value.document,
        fileUrl,
      ),
    };
  }
}
