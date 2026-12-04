import { Injectable } from '@nestjs/common';

import {
  BILLING_PLAN_CATALOG,
  billingPlans,
  type BillingInterval,
  type BillingPlanCode,
} from '../../enterprise/value-objects/billing-plan';
import {
  PaymentProvider,
  type PaymentPrice,
} from '../payments/payment-provider';

export interface BillingCatalogPlan {
  code: BillingPlanCode;
  limits: {
    maxBots: number;
    maxSources: number;
    monthlyMessages: number;
  };
  features: readonly string[];
  prices: Record<BillingInterval, PaymentPrice>;
  annualDiscountPercent: number;
}

@Injectable()
export class GetBillingPlansUseCase {
  constructor(private readonly payments: PaymentProvider) {}

  async execute(): Promise<{ plans: BillingCatalogPlan[] }> {
    const paidPrices = await this.payments.getPlanPrices();
    const currency = paidPrices.basic.month.currency;

    return {
      plans: billingPlans.map((code) => {
        const definition = BILLING_PLAN_CATALOG[code];
        const prices =
          code === 'free'
            ? {
                month: { amount: 0, currency },
                year: { amount: 0, currency },
              }
            : paidPrices[code];

        return {
          code,
          limits: {
            maxBots: definition.maxBots,
            maxSources: definition.maxSources,
            monthlyMessages: definition.monthlyMessages,
          },
          features: definition.features,
          prices,
          annualDiscountPercent: calculateAnnualDiscount(prices),
        };
      }),
    };
  }
}

function calculateAnnualDiscount(prices: Record<BillingInterval, PaymentPrice>) {
  if (prices.month.amount === 0) return 0;

  return Math.max(
    0,
    Math.round(
      (1 - prices.year.amount / (prices.month.amount * 12)) * 100,
    ),
  );
}
