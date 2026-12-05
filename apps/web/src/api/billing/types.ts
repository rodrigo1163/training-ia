import { z } from 'zod';

export const billingPlanCodes = [
  'free',
  'basic',
  'standard',
  'premium',
  'enterprise',
] as const;

export const billingIntervals = ['month', 'year'] as const;

export const billingFeatures = [
  'ai_model',
  'remove_branding',
  'priority_support',
] as const;

const nullableDateSchema = z.string().datetime().nullable();

export const billingProjectionSchema = z.object({
  effectivePlan: z.enum(billingPlanCodes),
  contractedPlan: z.enum(billingPlanCodes).nullable(),
  status: z
    .enum([
      'trialing',
      'active',
      'past_due',
      'unpaid',
      'incomplete',
      'incomplete_expired',
      'paused',
      'canceled',
    ])
    .nullable(),
  billingInterval: z.enum(billingIntervals).nullable(),
  trial: z.object({
    used: z.boolean(),
    usedAt: nullableDateSchema,
    endsAt: nullableDateSchema,
  }),
  currentPeriod: z.object({
    start: nullableDateSchema,
    end: nullableDateSchema,
    quotaStart: z.string().datetime(),
    quotaEnd: z.string().datetime(),
    nextRenewalAt: z.string().datetime(),
  }),
  cancellation: z.object({
    scheduled: z.boolean(),
    effectiveAt: nullableDateSchema,
  }),
  limits: z.object({
    maxBots: z.number().int().nonnegative(),
    maxSources: z.number().int().nonnegative(),
    monthlyMessages: z.number().int().nonnegative(),
  }),
  usage: z.object({
    bots: z.number().int().nonnegative(),
    sources: z.number().int().nonnegative(),
    messages: z.number().int().nonnegative(),
  }),
  available: z.object({
    bots: z.number().int().nonnegative(),
    sources: z.number().int().nonnegative(),
    messages: z.number().int().nonnegative(),
  }),
  exceeded: z.object({
    bots: z.boolean(),
    sources: z.boolean(),
    messages: z.boolean(),
  }),
  features: z.array(z.enum(billingFeatures)),
});

const billingSchema = billingProjectionSchema.extend({
  canManageBilling: z.boolean(),
});

export const billingResponseSchema = z.object({
  billing: billingSchema,
});

export const billingUpdatedEventSchema = z.object({
  type: z.literal('billing.updated'),
  organizationId: z.string().min(1),
  updatedAt: z.string().datetime(),
  billing: billingProjectionSchema,
});

const paymentPriceSchema = z.object({
  amount: z.number().int().nonnegative(),
  currency: z.string().min(1),
});

const billingPlanSchema = z.object({
  code: z.enum(billingPlanCodes),
  limits: z.object({
    maxBots: z.number().int().nonnegative(),
    maxSources: z.number().int().nonnegative(),
    monthlyMessages: z.number().int().nonnegative(),
  }),
  features: z.array(z.string()),
  prices: z.object({
    month: paymentPriceSchema,
    year: paymentPriceSchema,
  }),
  annualDiscountPercent: z.number().int().nonnegative(),
});

export const billingPlansResponseSchema = z.object({
  plans: z.array(billingPlanSchema),
});

export type BillingProjection = z.infer<typeof billingProjectionSchema>;
export type Billing = z.infer<typeof billingSchema>;
export type BillingUpdatedEvent = z.infer<typeof billingUpdatedEventSchema>;
export type BillingPlan = z.infer<typeof billingPlanSchema>;
export type BillingInterval = (typeof billingIntervals)[number];
export type BillingPlanCode = (typeof billingPlanCodes)[number];
