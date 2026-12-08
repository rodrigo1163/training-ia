import { Injectable } from '@nestjs/common';
import type { BillingEventBilling } from '../messaging/contracts/billing';
import { QuotaService } from '../billing/quota-service';
import { OrganizationBillingRepository } from '../billing/billing-repository';

export interface BillingProjection {
  effectivePlan: Awaited<ReturnType<QuotaService['getUsage']>>['plan']['plan'];
  contractedPlan: Awaited<
    ReturnType<OrganizationBillingRepository['ensureForOrganization']>
  >['contractedPlan'];
  status: Awaited<
    ReturnType<OrganizationBillingRepository['ensureForOrganization']>
  >['subscriptionStatus'];
  billingInterval: Awaited<
    ReturnType<OrganizationBillingRepository['ensureForOrganization']>
  >['billingInterval'];
  trial: {
    used: boolean;
    usedAt: Date | null;
    endsAt: Date | null;
  };
  currentPeriod: {
    start: Date | null;
    end: Date | null;
    quotaStart: Date;
    quotaEnd: Date;
    nextRenewalAt: Date;
  };
  cancellation: {
    scheduled: boolean;
    effectiveAt: Date | null;
  };
  limits: Awaited<ReturnType<QuotaService['getUsage']>>['plan']['limits'];
  usage: Awaited<ReturnType<QuotaService['getUsage']>>['usage'];
  available: Awaited<ReturnType<QuotaService['getUsage']>>['available'];
  exceeded: Awaited<ReturnType<QuotaService['getUsage']>>['exceeded'];
  features: Awaited<ReturnType<QuotaService['getUsage']>>['plan']['features'];
}

export interface GetBillingRequest {
  orgId: string;
  userCanManageBilling: boolean;
}

export function toBillingEventBilling(
  projection: BillingProjection,
): BillingEventBilling {
  return {
    effectivePlan: projection.effectivePlan,
    contractedPlan: projection.contractedPlan,
    status: projection.status,
    billingInterval: projection.billingInterval,
    trial: {
      used: projection.trial.used,
      usedAt: toIso(projection.trial.usedAt),
      endsAt: toIso(projection.trial.endsAt),
    },
    currentPeriod: {
      start: toIso(projection.currentPeriod.start),
      end: toIso(projection.currentPeriod.end),
      quotaStart: projection.currentPeriod.quotaStart.toISOString(),
      quotaEnd: projection.currentPeriod.quotaEnd.toISOString(),
      nextRenewalAt: projection.currentPeriod.nextRenewalAt.toISOString(),
    },
    cancellation: {
      scheduled: projection.cancellation.scheduled,
      effectiveAt: toIso(projection.cancellation.effectiveAt),
    },
    limits: projection.limits,
    usage: projection.usage,
    available: projection.available,
    exceeded: projection.exceeded,
    features: [...projection.features],
  };
}

@Injectable()
export class GetBillingUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly quotas: QuotaService,
  ) {}

  async execute({ orgId, userCanManageBilling }: GetBillingRequest) {
    return {
      ...(await this.getProjection(orgId)),
      canManageBilling: userCanManageBilling,
    };
  }

  async getProjection(orgId: string): Promise<BillingProjection> {
    const current = await this.billing.ensureForOrganization(orgId);
    const usage = await this.quotas.getUsage(orgId);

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
    };
  }
}

function toIso(value: Date | null): string | null {
  return value?.toISOString() ?? null;
}
