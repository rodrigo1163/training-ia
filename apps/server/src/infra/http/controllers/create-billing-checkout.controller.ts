import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import z from 'zod';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { CreateBillingCheckoutUseCase } from '@/domain/application/use-cases/create-billing-checkout';
import {
  BillingSubscriptionAlreadyExistsError,
  BillingTrialAlreadyUsedError,
} from '@/domain/application/billing/errors';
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
    @Body(bodyPipe) body: Body,
    @Param('orgSlug') orgSlug: string,
    @OrganizationMemberContext() member: OrganizationMember,
  ) {
    const result = await this.createCheckout.execute({
      orgId: member.orgId.toString(),
      orgSlug,
      plan: body.plan,
      interval: body.interval,
    });

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message);
        case BillingSubscriptionAlreadyExistsError:
          throw new ConflictException({
            code: 'billing_portal_required',
            message: error.message,
          });
        case BillingTrialAlreadyUsedError:
          throw new ConflictException({
            code: 'billing_trial_already_used',
            message: error.message,
          });
        default:
          throw new BadRequestException(error.message);
      }
    }

    const { url, reused } = result.value;

    return {
      checkout: {
        url,
        reused,
      },
    };
  }
}
