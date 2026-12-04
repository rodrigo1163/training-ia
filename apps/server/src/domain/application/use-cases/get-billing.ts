import { Injectable } from '@nestjs/common';
import { QuotaService } from '../billing/quota-service';
import { OrganizationBillingRepository } from '../billing/billing-repository';

@Injectable()
export class GetBillingUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly quotas: QuotaService,
  ) {}

  async execute(organizationId: string, userCanManageBilling: boolean) {
    const current = await this.billing.ensureForOrganization(organizationId);
    const usage = await this.quotas.getUsage(organizationId);

    return {
      effectivePlan: usage.plan.plan,
      contractedPlan: current.contractedPlan,
      status: current.subscriptionStatus,
      billingInterval: current.billingInterval,
      trial: {
        used: current.trialUsedAt !== null,
        usedAt: current.trialUsedAt,
        endsAt: current.trialEndsAt,
      },
      currentPeriod: {
        start: current.currentPeriodStart,
        end: current.currentPeriodEnd,
        quotaStart: usage.period.periodStart,
        quotaEnd: usage.period.periodEnd,
        nextRenewalAt: usage.period.periodEnd,
      },
      cancellation: {
        scheduled: current.cancelAtPeriodEnd,
        effectiveAt: current.cancelAtPeriodEnd
          ? current.currentPeriodEnd
          : null,
      },
      limits: usage.plan.limits,
      usage: usage.usage,
      available: usage.available,
      exceeded: usage.exceeded,
      features: usage.plan.features,
      canManageBilling: userCanManageBilling,
    };
  }
}
