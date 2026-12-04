import { BadRequestException, Body, ConflictException, Controller, Param, Post, UseGuards } from '@nestjs/common';
import z from 'zod';
import { CreateBillingCheckoutUseCase } from '@/domain/application/use-cases/create-billing-checkout';
import { BillingSubscriptionAlreadyExistsError, BillingTrialAlreadyUsedError } from '@/domain/application/billing/errors';
import { OrganizationGuard } from '../guards/organization.guard';
import { OrganizationOwnerGuard } from '../guards/organization-owner.guard';
import { OrganizationMemberContext } from '../decorators/organization-member.decorator';
import { ZodValidationPipe } from '../pipes/zod-validation-pipe';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';

const bodySchema = z.object({
  plan: z.enum(['basic', 'standard', 'premium', 'enterprise']),
  interval: z.enum(['month', 'year']),
});
const bodyPipe = new ZodValidationPipe(bodySchema);
type Body = z.infer<typeof bodySchema>;

@Controller('organization/:orgSlug/billing/checkout')
@UseGuards(OrganizationGuard, OrganizationOwnerGuard)
export class CreateBillingCheckoutController {
  constructor(private readonly createCheckout: CreateBillingCheckoutUseCase) {}

  @Post()
  async handle(
    @Param('orgSlug') orgSlug: string,
    @Body(bodyPipe) body: Body,
    @OrganizationMemberContext() member: OrganizationMember,
  ) {
    try {
      return await this.createCheckout.execute({
        organizationId: member.orgId.toString(),
        plan: body.plan,
        interval: body.interval,
        organizationSlug: orgSlug,
      });
    } catch (error) {
      if (error instanceof BillingSubscriptionAlreadyExistsError) {
        throw new ConflictException({ code: 'billing_portal_required', message: error.message });
      }
      if (error instanceof BillingTrialAlreadyUsedError) {
        throw new ConflictException({ code: 'billing_trial_already_used', message: error.message });
      }
      throw new BadRequestException(error instanceof Error ? error.message : 'Não foi possível iniciar o Checkout.');
    }
  }
}
