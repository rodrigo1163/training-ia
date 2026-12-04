export const billingPlans = [
  'free',
  'basic',
  'standard',
  'premium',
  'enterprise',
] as const;

export type BillingPlan = (typeof billingPlans)[number];

export const billingIntervals = ['month', 'year'] as const;
export type BillingInterval = (typeof billingIntervals)[number];

export const billingSubscriptionStatuses = [
  'trialing',
  'active',
  'past_due',
  'unpaid',
  'incomplete',
  'incomplete_expired',
  'paused',
  'canceled',
] as const;

export type BillingSubscriptionStatus =
  (typeof billingSubscriptionStatuses)[number];

export const billingFeatures = [
  'ai_model',
  'remove_branding',
  'priority_support',
] as const;

export type BillingFeature = (typeof billingFeatures)[number];

export interface BillingPlanDefinition {
  plan: BillingPlan;
  maxBots: number;
  maxSources: number;
  monthlyMessages: number;
  features: readonly BillingFeature[];
}

export const BILLING_PLAN_CATALOG: Readonly<
  Record<BillingPlan, BillingPlanDefinition>
> = {
  free: {
    plan: 'free',
    maxBots: 1,
    maxSources: 25,
    monthlyMessages: 150,
    features: ['ai_model'],
  },
  basic: {
    plan: 'basic',
    maxBots: 1,
    maxSources: 160,
    monthlyMessages: 500,
    features: ['ai_model'],
  },
  standard: {
    plan: 'standard',
    maxBots: 2,
    maxSources: 570,
    monthlyMessages: 1500,
    features: ['ai_model'],
  },
  premium: {
    plan: 'premium',
    maxBots: 5,
    maxSources: 1700,
    monthlyMessages: 5000,
    features: ['ai_model', 'remove_branding'],
  },
  enterprise: {
    plan: 'enterprise',
    maxBots: 15,
    maxSources: 5800,
    monthlyMessages: 15000,
    features: ['ai_model', 'remove_branding', 'priority_support'],
  },
};

export function getBillingPlanDefinition(plan: BillingPlan) {
  return BILLING_PLAN_CATALOG[plan];
}

export function isBillingPlan(value: string): value is BillingPlan {
  return (billingPlans as readonly string[]).includes(value);
}

export function isBillingInterval(value: string): value is BillingInterval {
  return (billingIntervals as readonly string[]).includes(value);
}

export function isBillingSubscriptionStatus(
  value: string,
): value is BillingSubscriptionStatus {
  return (billingSubscriptionStatuses as readonly string[]).includes(value);
}
