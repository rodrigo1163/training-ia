import type { EnvService } from '@/infra/env/env.service';
import type { BillingInterval, BillingPlanCode } from '@/domain/enterprise/value-objects/billing-plan';

type PriceMap = Record<BillingPlanCode, Record<BillingInterval, string>>;

export class StripePriceCatalog {
  private readonly prices: PriceMap;

  constructor(env: EnvService) {
    this.prices = {
      free: { month: env.get('STRIPE_PRICE_FREE_MONTH'), year: env.get('STRIPE_PRICE_FREE_YEAR') },
      basic: { month: env.get('STRIPE_PRICE_BASIC_MONTH'), year: env.get('STRIPE_PRICE_BASIC_YEAR') },
      standard: { month: env.get('STRIPE_PRICE_STANDARD_MONTH'), year: env.get('STRIPE_PRICE_STANDARD_YEAR') },
      premium: { month: env.get('STRIPE_PRICE_PREMIUM_MONTH'), year: env.get('STRIPE_PRICE_PREMIUM_YEAR') },
      enterprise: { month: env.get('STRIPE_PRICE_ENTERPRISE_MONTH'), year: env.get('STRIPE_PRICE_ENTERPRISE_YEAR') },
    };
  }

  resolvePriceId(plan: BillingPlanCode, interval: BillingInterval): string {
    const priceId = this.prices[plan][interval];
    if (!priceId) {
      throw new Error(`Price ID não configurado para ${plan}/${interval}.`);
    }
    return priceId;
  }

  identifyPrice(priceId: string): { plan: BillingPlanCode; interval: BillingInterval } | null {
    for (const plan of Object.keys(this.prices) as BillingPlanCode[]) {
      for (const interval of ['month', 'year'] as const) {
        if (this.prices[plan][interval] === priceId) return { plan, interval };
      }
    }
    return null;
  }
}
