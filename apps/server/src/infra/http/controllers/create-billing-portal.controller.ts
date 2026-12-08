import {
  BadRequestException,
  Controller,
  NotFoundException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { CreateBillingPortalUseCase } from '@/domain/application/use-cases/create-billing-portal';
import { OrganizationGuard } from '../guards/organization.guard';
import { OrganizationOwnerGuard } from '../guards/organization-owner.guard';
import { OrganizationMemberContext } from '../decorators/organization-member.decorator';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';

@Controller('organization/:orgSlug/billing/portal')
@UseGuards(OrganizationGuard, OrganizationOwnerGuard)
export class CreateBillingPortalController {
  constructor(private readonly createPortal: CreateBillingPortalUseCase) {}

  @Post()
  async handle(
    @OrganizationMemberContext() member: OrganizationMember,
  ) {
    const result = await this.createPortal.execute(member.orgId.toString());

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof ResourceNotFoundError) {
        throw new NotFoundException(error.message);
      }

      throw new BadRequestException(error.message);
    }

    const { url } = result.value;

    return {
      portal: { url },
    };
  }
}
