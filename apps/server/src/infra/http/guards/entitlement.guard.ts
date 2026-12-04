import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { OrganizationRequest } from './organization.guard';
import { REQUIRED_FEATURE_KEY } from '../decorators/requires-feature.decorator';
import { EffectivePlanService } from '@/domain/application/billing/effective-plan-service';
import type { BillingFeature } from '@/domain/enterprise/value-objects/billing-plan';

@Injectable()
export class EntitlementGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly effectivePlans: EffectivePlanService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const feature = this.reflector.getAllAndOverride<BillingFeature | undefined>(
      REQUIRED_FEATURE_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!feature) return true;

    const request = context.switchToHttp().getRequest<OrganizationRequest>();
    const organizationId = request.organizationMember?.orgId.toString();
    if (!organizationId) {
      throw new ForbiddenException({
        code: 'organization_required',
        message: 'A organização não foi identificada.',
      });
    }

    const plan = await this.effectivePlans.resolve(organizationId);
    if (!plan.features.includes(feature)) {
      throw new ForbiddenException({
        code: 'feature_unavailable',
        feature,
        plan: plan.plan,
        message: 'Este recurso não está disponível no plano atual.',
      });
    }

    return true;
  }
}
