import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { getBillingPlanDefinition } from '../../enterprise/value-objects/billing-plan';
import type { EffectivePlan } from '../billing/effective-plan-service';
import type { QuotaService } from '../billing/quota-service';
import { makeOrganizationBilling } from '../../../../test/factories/make-organization-billing';
import { InMemoryOrganizationBillingRepository } from '../../../../test/repositories/in-memory-organization-billing-repository';
import { GetBillingUseCase } from './get-billing';

describe('GetBillingUseCase', () => {
  it('returns billing, quota usage and the caller billing permission', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    const trialUsedAt = new Date('2026-01-15T00:00:00.000Z');
    const currentPeriodStart = new Date('2026-11-01T00:00:00.000Z');
    const currentPeriodEnd = new Date('2026-12-01T00:00:00.000Z');
    billing.items.set(
      'org-1',
      makeOrganizationBilling({
        organizationId: new UniqueEntityId('org-1'),
        stripeCustomerId: 'customer-1',
        contractedPlan: 'standard',
        billingInterval: 'month',
        subscriptionStatus: 'active',
        trialUsedAt,
        currentPeriodStart,
        currentPeriodEnd,
        cancelAtPeriodEnd: true,
      }),
    );

    const plan: EffectivePlan = {
      plan: 'standard',
      contractedPlan: 'standard',
      status: 'active',
      trialEndsAt: null,
      currentPeriodEnd,
      cancelAtPeriodEnd: true,
      gracePeriodEndsAt: null,
      features: getBillingPlanDefinition('standard').features,
      limits: getBillingPlanDefinition('standard'),
    };
    const periodStart = new Date('2026-11-01T00:00:00.000Z');
    const periodEnd = new Date('2026-12-01T00:00:00.000Z');
    const quotas = {
      getUsage: async () => ({
        plan,
        period: {
          id: 'period-1',
          orgId: 'org-1',
          periodStart,
          periodEnd,
          messagesUsed: 12,
        },
        usage: { bots: 2, sources: 5, messages: 12 },
        available: { bots: 8, sources: 95, messages: 988 },
        exceeded: { bots: false, sources: false, messages: false },
      }),
    } as unknown as QuotaService;

    const result = await new GetBillingUseCase(billing, quotas).execute({
      orgId: 'org-1',
      userCanManageBilling: true,
    });

    expect(result).toMatchObject({
      effectivePlan: 'standard',
      contractedPlan: 'standard',
      status: 'active',
      billingInterval: 'month',
      trial: { used: true, usedAt: trialUsedAt, endsAt: null },
      currentPeriod: {
        start: currentPeriodStart,
        end: currentPeriodEnd,
        quotaStart: periodStart,
        quotaEnd: periodEnd,
        nextRenewalAt: periodEnd,
      },
      cancellation: { scheduled: true, effectiveAt: currentPeriodEnd },
      usage: { bots: 2, sources: 5, messages: 12 },
      canManageBilling: true,
    });
  });

  it('marks cancellation as unscheduled and hides trial usage when unused', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    const quotas = {
      getUsage: async () => ({
        plan: {
          plan: 'free',
          contractedPlan: null,
          status: null,
          trialEndsAt: null,
          currentPeriodEnd: null,
          cancelAtPeriodEnd: false,
          gracePeriodEndsAt: null,
          features: [],
          limits: { maxBots: 1, maxSources: 1, monthlyMessages: 1 },
        },
        period: {
          id: 'period-1',
          orgId: 'org-1',
          periodStart: new Date('2026-11-01T00:00:00.000Z'),
          periodEnd: new Date('2026-12-01T00:00:00.000Z'),
          messagesUsed: 0,
        },
        usage: { bots: 0, sources: 0, messages: 0 },
        available: { bots: 1, sources: 1, messages: 1 },
        exceeded: { bots: false, sources: false, messages: false },
      }),
    } as unknown as QuotaService;

    const result = await new GetBillingUseCase(billing, quotas).execute({
      orgId: 'org-1',
      userCanManageBilling: false,
    });

    expect(result.trial).toEqual({ used: false, usedAt: null, endsAt: null });
    expect(result.cancellation).toEqual({
      scheduled: false,
      effectiveAt: null,
    });
    expect(result.canManageBilling).toBe(false);
  });
});
