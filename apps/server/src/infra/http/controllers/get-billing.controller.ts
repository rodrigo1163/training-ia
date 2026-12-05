import { Controller, Get, Param, UseGuards } from '@nestjs/common';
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
  async handle(
    @Param('orgSlug') _orgSlug: string,
    @OrganizationMemberContext() member: OrganizationMember,
  ) {
    const result = await this.getBilling.execute(
      member.orgId.toString(),
      member.role === 'owner',
    );

    return {
      billing: BillingPresenter.toHTTP(result),
    };
  }
}
