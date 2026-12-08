import { Controller, Get, UseGuards } from '@nestjs/common';
import { GetBillingUseCase } from '@/domain/application/use-cases/get-billing';
import { OrganizationGuard } from '../guards/organization.guard';
import { OrganizationMemberContext } from '../decorators/organization-member.decorator';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { BillingPresenter } from '@/infra/http/presenters/billing-presenter';

@Controller('organization/:orgSlug/billing')
@UseGuards(OrganizationGuard)
export class GetBillingController {
  constructor(private readonly getBilling: GetBillingUseCase) {}

  @Get()
  async handle(@OrganizationMemberContext() member: OrganizationMember) {
    const result = await this.getBilling.execute({
      orgId: member.orgId.toString(),
      userCanManageBilling: member.role === 'owner',
    });

    return {
      billing: BillingPresenter.toHTTP(result),
    };
  }
}
