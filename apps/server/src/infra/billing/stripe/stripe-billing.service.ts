import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { EnvService } from '@/infra/env/env.service';
import { StripeBilling, type StripeBillingEvent, type StripeCheckoutSession, type StripeSubscription } from '@/domain/application/billing/stripe-billing';
import type { BillingInterval, BillingPlan } from '@/domain/enterprise/value-objects/billing-plan';

type PriceMap = Record<BillingPlan, Record<BillingInterval, string>>;

export class StripeWebhookSignatureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StripeWebhookSignatureError';
  }
}

@Injectable()
export class StripeBillingService extends StripeBilling {
  private readonly client: Stripe | null;
  private readonly prices: PriceMap;

  constructor(private readonly env: EnvService) {
    super();
    const secretKey = env.get('STRIPE_SECRET_KEY');
    const configuredApiVersion = env.get('STRIPE_API_VERSION');
    this.client = secretKey
      ? new Stripe(secretKey, {
          ...(configuredApiVersion
            ? { apiVersion: configuredApiVersion as Stripe.LatestApiVersion }
            : {}),
          typescript: true,
          maxNetworkRetries: 2,
        })
      : null;
    this.prices = {
      free: {
        month: env.get('STRIPE_PRICE_FREE_MONTH'),
        year: env.get('STRIPE_PRICE_FREE_YEAR'),
      },
      basic: {
        month: env.get('STRIPE_PRICE_BASIC_MONTH'),
        year: env.get('STRIPE_PRICE_BASIC_YEAR'),
      },
      standard: {
        month: env.get('STRIPE_PRICE_STANDARD_MONTH'),
        year: env.get('STRIPE_PRICE_STANDARD_YEAR'),
      },
      premium: {
        month: env.get('STRIPE_PRICE_PREMIUM_MONTH'),
        year: env.get('STRIPE_PRICE_PREMIUM_YEAR'),
      },
      enterprise: {
        month: env.get('STRIPE_PRICE_ENTERPRISE_MONTH'),
        year: env.get('STRIPE_PRICE_ENTERPRISE_YEAR'),
      },
    };
  }

  async createCustomer(input: {
    organizationId: string;
    email?: string;
    name?: string;
  }) {
    const stripe = this.getClient();
    const customer = await stripe.customers.create(
      {
        email: input.email,
        name: input.name,
        metadata: { organizationId: input.organizationId },
      },
      { idempotencyKey: `customer:organization:${input.organizationId}` },
    );

    return { id: customer.id };
  }

  async createCheckoutSession(input: {
    customerId: string;
    priceId: string;
    organizationId: string;
    intentId: string;
    includeTrial: boolean;
    idempotencyKey: string;
  }): Promise<StripeCheckoutSession> {
    const stripe = this.getClient();
    const trialData = input.includeTrial
      ? {
          trial_period_days: 7,
          trial_settings: {
            end_behavior: {
              missing_payment_method: 'cancel' as const,
            },
          },
        }
      : {};
    const session = await stripe.checkout.sessions.create(
      {
        mode: 'subscription',
        customer: input.customerId,
        line_items: [{ price: input.priceId, quantity: 1 }],
        payment_method_collection: 'if_required',
        subscription_data: {
          metadata: {
            organizationId: input.organizationId,
            checkoutIntentId: input.intentId,
          },
          ...trialData,
        },
        metadata: {
          organizationId: input.organizationId,
          checkoutIntentId: input.intentId,
        },
        client_reference_id: input.organizationId,
        success_url: this.env.get('STRIPE_CHECKOUT_SUCCESS_URL'),
        cancel_url: this.env.get('STRIPE_CHECKOUT_CANCEL_URL'),
      },
      { idempotencyKey: input.idempotencyKey },
    );

    if (!session.url) {
      throw new Error('Stripe não retornou a URL do Checkout.');
    }

    return {
      id: session.id,
      url: session.url,
      expiresAt: new Date(session.expires_at * 1000),
    };
  }

  async createPortalSession(input: { customerId: string }) {
    const session = await this.getClient().billingPortal.sessions.create({
      customer: input.customerId,
      return_url: this.env.get('STRIPE_PORTAL_RETURN_URL'),
    });

    return { url: session.url };
  }

  async retrieveSubscription(subscriptionId: string): Promise<StripeSubscription | null> {
    try {
      const subscription = await this.getClient().subscriptions.retrieve(
        subscriptionId,
        { expand: ['items.data.price'] },
      );
      const item = subscription.items.data[0];
      const priceId = typeof item?.price === 'string' ? item.price : item?.price.id;
      const mapped = priceId ? this.findPlanByPriceId(priceId) : null;
      const customerId = typeof subscription.customer === 'string'
        ? subscription.customer
        : subscription.customer.id;

      return {
        id: subscription.id,
        customerId,
        priceId: priceId ?? null,
        plan: mapped?.plan ?? null,
        interval: mapped?.interval ?? null,
        status: subscription.status,
        trialEnd: subscription.trial_end
          ? new Date(subscription.trial_end * 1000)
          : null,
        currentPeriodStart: item?.current_period_start
          ? new Date(item.current_period_start * 1000)
          : null,
        currentPeriodEnd: item?.current_period_end
          ? new Date(item.current_period_end * 1000)
          : null,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        canceledAt: subscription.canceled_at
          ? new Date(subscription.canceled_at * 1000)
          : null,
      };
    } catch (error) {
      if (error instanceof Stripe.errors.StripeError && error.code === 'resource_missing') {
        return null;
      }
      throw error;
    }
  }

  async cancelSubscription(subscriptionId: string) {
    await this.getClient().subscriptions.cancel(subscriptionId);
  }

  async constructEvent(rawBody: Buffer, signature: string): Promise<StripeBillingEvent> {
    const webhookSecret = this.env.get('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) throw new Error('STRIPE_WEBHOOK_SECRET não configurado.');

    let event: Stripe.Event;
    try {
      event = this.getClient().webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (error) {
      throw new StripeWebhookSignatureError(error instanceof Error ? error.message : 'Assinatura inválida.');
    }
    const object = event.data.object as unknown as Record<string, unknown>;
    const metadata = isRecord(object.metadata) ? object.metadata : {};
    const customer = object.customer;
    const parent = isRecord(object.parent) ? object.parent : null;
    const subscriptionDetails = parent && isRecord(parent.subscription_details)
      ? parent.subscription_details
      : null;
    const subscription = object.subscription ?? subscriptionDetails?.subscription;

    return {
      id: event.id,
      type: event.type,
      createdAt: new Date(event.created * 1000),
      objectId: typeof object.id === 'string' ? object.id : null,
      organizationId: stringValue(metadata.organizationId) ?? stringValue(object.client_reference_id),
      checkoutSessionId: event.type.startsWith('checkout.session.')
        ? typeof object.id === 'string' ? object.id : null
        : null,
      subscriptionId: typeof subscription === 'string'
        ? subscription
        : isRecord(subscription) ? stringValue(subscription.id)
        : event.type.startsWith('customer.subscription.') && typeof object.id === 'string'
          ? object.id
          : null,
      customerId: typeof customer === 'string'
        ? customer
        : null,
    };
  }

  getPriceId(plan: BillingPlan, interval: BillingInterval) {
    const priceId = this.prices[plan][interval];
    if (!priceId) {
      throw new Error(`Price ID não configurado para ${plan}/${interval}.`);
    }
    return priceId;
  }

  private findPlanByPriceId(priceId: string) {
    for (const plan of Object.keys(this.prices) as BillingPlan[]) {
      for (const interval of ['month', 'year'] as BillingInterval[]) {
        if (this.prices[plan][interval] === priceId) return { plan, interval };
      }
    }
    return null;
  }

  private getClient() {
    if (!this.client) {
      throw new Error('Stripe não está configurado neste ambiente.');
    }
    return this.client;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function stringValue(value: unknown) {
  return typeof value === 'string' ? value : null;
}
