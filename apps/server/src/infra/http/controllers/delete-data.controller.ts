import { DeleteDataUseCase } from '@/domain/application/use-cases/delete-data';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import {
  Controller,
  Delete,
  BadRequestException,
  HttpCode,
  HttpStatus,
  Param,
  UseGuards,
} from '@nestjs/common';

@Controller('organization/:orgSlug/bots/:botSlug/fetch-data')
@UseGuards(OrganizationGuard)
export class DeleteDataController {
  constructor(private readonly deleteData: DeleteDataUseCase) {}

  @Delete(':documentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Param('documentId') documentId: string,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ): Promise<void> {
    const { orgId } = organizationMember;

    const result = await this.deleteData.execute({
      orgId,
      botSlug,
      documentId,
    });

    if (result.isLeft()) {
      throw new BadRequestException(result.value.message);
    }
  }
}
