import type { EnvService } from '@/infra/env/env.service';
import type {
  BillingInterval,
  BillingPlanCode,
} from '@/domain/enterprise/value-objects/billing-plan';
import type {
  PaidBillingPlanCode,
  PaymentPlanPrices,
} from '@/domain/application/payments/payment-provider';
import type Stripe from 'stripe';

type PriceMap = Record<BillingPlanCode, Record<BillingInterval, string>>;

export class StripePriceCatalog {
  private readonly prices: PriceMap;
  private cachedPlanPrices: Promise<PaymentPlanPrices> | null = null;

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

  getPriceId(plan: PaidBillingPlanCode, interval: BillingInterval): string {
    return this.resolvePriceId(plan, interval);
  }

  getPlanPrices(client: Stripe): Promise<PaymentPlanPrices> {
    if (!this.cachedPlanPrices) {
      this.cachedPlanPrices = this.fetchPlanPrices(client).catch((error) => {
        this.cachedPlanPrices = null;
        throw error;
      });
    }

    return this.cachedPlanPrices;
  }

  private async fetchPlanPrices(client: Stripe): Promise<PaymentPlanPrices> {
    const plans = ['basic', 'standard', 'premium', 'enterprise'] as const;
    const prices = await Promise.all(
      plans.flatMap((plan) =>
        (['month', 'year'] as const).map(async (interval) => {
          const price = await client.prices.retrieve(
            this.getPriceId(plan, interval),
          );

          if (
            price.unit_amount === null ||
            price.recurring?.interval !== interval
          ) {
            throw new Error(`Preço Stripe inválido para ${plan}/${interval}.`);
          }

          return {
            plan,
            interval,
            price: {
              amount: price.unit_amount,
              currency: price.currency,
            },
          };
        }),
      ),
    );

    return prices.reduce<PaymentPlanPrices>(
      (catalog, item) => {
        catalog[item.plan][item.interval] = item.price;
        return catalog;
      },
      {
        basic: {} as PaymentPlanPrices['basic'],
        standard: {} as PaymentPlanPrices['standard'],
        premium: {} as PaymentPlanPrices['premium'],
        enterprise: {} as PaymentPlanPrices['enterprise'],
      },
    );
  }
}
