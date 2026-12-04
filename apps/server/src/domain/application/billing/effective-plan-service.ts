import { Injectable } from '@nestjs/common';
import { OrganizationBillingRepository } from './billing-repository';
import {
  getBillingPlanDefinition,
  type BillingFeature,
  type BillingPlanCode,
} from '../../enterprise/value-objects/billing-plan';

export interface EffectivePlan {
  plan: BillingPlanCode;
  contractedPlan: BillingPlanCode | null;
  status: string | null;
  trialEndsAt: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  gracePeriodEndsAt: Date | null;
  features: readonly BillingFeature[];
  limits: {
    maxBots: number;
    maxSources: number;
    monthlyMessages: number;
  };
}

@Injectable()
export class EffectivePlanService {
  constructor(
    private readonly billing: OrganizationBillingRepository,
  ) {}

  async resolve(
    organizationId: string,
    now = new Date(),
  ): Promise<EffectivePlan> {
    const billing = await this.billing.ensureForOrganization(
      organizationId,
      now,
    );

    const contractedPlan = billing.contractedPlan;
    const hasValidPlan =
      contractedPlan !== null && this.isContractedPlanValid(billing, now);
    const plan = hasValidPlan ? contractedPlan : 'free';
    const definition = getBillingPlanDefinition(plan);

    return {
      plan,
      contractedPlan,
      status: billing.subscriptionStatus,
      trialEndsAt: billing.trialEndsAt,
      currentPeriodEnd: billing.currentPeriodEnd,
      cancelAtPeriodEnd: billing.cancelAtPeriodEnd,
      gracePeriodEndsAt: billing.gracePeriodEndsAt,
      features: definition.features,
      limits: {
        maxBots: definition.maxBots,
        maxSources: definition.maxSources,
        monthlyMessages: definition.monthlyMessages,
      },
    };
  }

  private isContractedPlanValid(
    billing: Awaited<ReturnType<OrganizationBillingRepository['ensureForOrganization']>>,
    now: Date,
  ) {
    switch (billing.subscriptionStatus) {
      case 'trialing':
        return billing.trialEndsAt !== null && now < billing.trialEndsAt;
      case 'active':
        return billing.currentPeriodEnd !== null && now < billing.currentPeriodEnd;
      case 'past_due':
        return (
          billing.gracePeriodEndsAt !== null && now < billing.gracePeriodEndsAt
        );
      default:
        return false;
    }
  }
}
