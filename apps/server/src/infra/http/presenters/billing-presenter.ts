import type { BillingProjection } from '@/domain/application/use-cases/get-billing';

export class BillingPresenter {
  static toHTTP(
    billing: BillingProjection & { canManageBilling: boolean },
  ) {
    return {
      effectivePlan: billing.effectivePlan,
      contractedPlan: billing.contractedPlan,
      status: billing.status,
      billingInterval: billing.billingInterval,
      trial: {
        used: billing.trial.used,
        usedAt: toIso(billing.trial.usedAt),
        endsAt: toIso(billing.trial.endsAt),
      },
      currentPeriod: {
        start: toIso(billing.currentPeriod.start),
        end: toIso(billing.currentPeriod.end),
        quotaStart: billing.currentPeriod.quotaStart.toISOString(),
        quotaEnd: billing.currentPeriod.quotaEnd.toISOString(),
        nextRenewalAt: billing.currentPeriod.nextRenewalAt.toISOString(),
      },
      cancellation: {
        scheduled: billing.cancellation.scheduled,
        effectiveAt: toIso(billing.cancellation.effectiveAt),
      },
      limits: billing.limits,
      usage: billing.usage,
      available: billing.available,
      exceeded: billing.exceeded,
      features: [...billing.features],
      canManageBilling: billing.canManageBilling,
    };
  }

}

function toIso(value: Date | null): string | null {
  return value?.toISOString() ?? null;
}
