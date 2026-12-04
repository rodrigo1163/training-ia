import { z } from 'zod';

import {
  billingFeatures,
  billingIntervals,
  billingPlans,
  billingSubscriptionStatuses,
} from '@/domain/enterprise/value-objects/billing-plan';

export const BILLING_UPDATED_CHANNEL = 'billing.updated';

const nullableDateSchema = z.string().datetime().nullable();

export const billingProjectionSchema = z
  .object({
    effectivePlan: z.enum(billingPlans),
    contractedPlan: z.enum(billingPlans).nullable(),
    status: z.enum(billingSubscriptionStatuses).nullable(),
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
  })
  .strict();

export const billingEventSchema = z
  .object({
    type: z.literal(BILLING_UPDATED_CHANNEL),
    organizationId: z.string().min(1),
    updatedAt: z.string().datetime(),
    billing: billingProjectionSchema,
  })
  .strict();

export type BillingEventBilling = z.infer<typeof billingProjectionSchema>;
export type BillingEvent = z.infer<typeof billingEventSchema>;
