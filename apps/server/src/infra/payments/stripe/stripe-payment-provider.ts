import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { InvalidWebhookSignatureError } from '@/domain/application/payments/errors/invalid-webhook-signature-error';
import { PaymentProvider } from '@/domain/application/payments/payment-provider';
import type {
  CreateCheckoutInput,
  CreateCustomerInput,
  CreatePortalInput,
  PaymentCheckoutSession,
  PaymentCustomer,
  PaymentEvent,
  PaymentPlanPrices,
  PaymentPortalSession,
  PaymentSubscription,
} from '@/domain/application/payments/payment-provider';
import { EnvService } from '@/infra/env/env.service';
import { StripePaymentMapper } from './stripe-payment.mapper';
import { StripePriceCatalog } from './stripe-price-catalog';

export class StripeNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'StripeNotConfiguredError';
  }
}

@Injectable()
export class StripePaymentProvider extends PaymentProvider {
  private readonly client: Stripe | null;
  private readonly priceCatalog: StripePriceCatalog;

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
    this.priceCatalog = new StripePriceCatalog(env);
  }

  async getPlanPrices(): Promise<PaymentPlanPrices> {
    return this.priceCatalog.getPlanPrices(this.getClient());
  }

  async createCustomer(input: CreateCustomerInput): Promise<PaymentCustomer> {
    const customer = await this.getClient().customers.create(
      {
        email: input.email,
        name: input.name,
        metadata: { organizationId: input.orgId },
      },
      { idempotencyKey: `customer:organization:${input.orgId}` },
    );

    return { id: customer.id };
  }

  async createCheckoutSession(
    input: CreateCheckoutInput,
  ): Promise<PaymentCheckoutSession> {
    const session = await this.getClient().checkout.sessions.create(
      this.buildCheckoutParams(input),
      { idempotencyKey: input.idempotencyKey },
    );

    return StripePaymentMapper.toCheckoutSession(session);
  }

  async createPortalSession(
    input: CreatePortalInput,
  ): Promise<PaymentPortalSession> {
    const session = await this.getClient().billingPortal.sessions.create({
      customer: input.customerId,
      return_url: input.orgSlug
        ? this.billingUrl(input.orgSlug)
        : this.env.get('STRIPE_PORTAL_RETURN_URL'),
    });

    return { url: session.url };
  }

  async retrieveSubscription(
    subscriptionId: string,
  ): Promise<PaymentSubscription | null> {
    try {
      const subscription = await this.getClient().subscriptions.retrieve(
        subscriptionId,
        { expand: ['items.data.price'] },
      );
      return StripePaymentMapper.toSubscription(
        subscription,
        this.priceCatalog,
      );
    } catch (error) {
      if (
        error instanceof Stripe.errors.StripeError &&
        error.code === 'resource_missing'
      ) {
        return null;
      }
      throw error;
    }
  }

  async cancelSubscriptionImmediately(subscriptionId: string): Promise<void> {
    await this.getClient().subscriptions.cancel(subscriptionId);
  }

  async parseWebhookEvent(
    rawBody: Buffer,
    signature: string,
  ): Promise<PaymentEvent> {
    const webhookSecret = this.env.get('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new StripeNotConfiguredError(
        'STRIPE_WEBHOOK_SECRET não configurado.',
      );
    }

    let event: Stripe.Event;
    try {
      event = this.getClient().webhooks.constructEvent(
        rawBody,
        signature,
        webhookSecret,
      );
    } catch (error) {
      if (error instanceof Stripe.errors.StripeSignatureVerificationError) {
        throw new InvalidWebhookSignatureError(error.message);
      }
      throw error;
    }

    return StripePaymentMapper.toPaymentEvent(event);
  }

  private buildCheckoutParams(
    input: CreateCheckoutInput,
  ): Stripe.Checkout.SessionCreateParams {
    const trialConfig =
      input.trialDays === null
        ? {}
        : {
            trial_period_days: input.trialDays,
            trial_settings: {
              end_behavior: { missing_payment_method: 'cancel' as const },
            },
          };

    return {
      mode: 'subscription',
      customer: input.customerId,
      line_items: [
        {
          price: this.priceCatalog.resolvePriceId(input.plan, input.interval),
          quantity: 1,
        },
      ],
      payment_method_collection: 'if_required',
      subscription_data: {
        metadata: {
          organizationId: input.orgId,
          checkoutIntentId: input.intentId,
        },
        ...trialConfig,
      },
      metadata: {
        organizationId: input.orgId,
        checkoutIntentId: input.intentId,
      },
      client_reference_id: input.orgId,
      success_url: input.orgSlug
        ? this.billingUrl(input.orgSlug, 'success')
        : this.env.get('STRIPE_CHECKOUT_SUCCESS_URL'),
      cancel_url: input.orgSlug
        ? this.billingUrl(input.orgSlug, 'cancelled')
        : this.env.get('STRIPE_CHECKOUT_CANCEL_URL'),
    };
  }

  private billingUrl(
    orgSlug: string,
    checkoutState?: 'success' | 'cancelled',
  ): string {
    const url = new URL(
      `${this.env.get('CLIENT_ORIGIN').replace(/\/$/, '')}/org/${encodeURIComponent(orgSlug)}/billing`,
    );

    if (checkoutState) {
      url.searchParams.set('checkout', checkoutState);
    }

    return url.toString();
  }

  private getClient(): Stripe {
    if (!this.client) {
      throw new StripeNotConfiguredError(
        'Stripe não está configurado neste ambiente.',
      );
    }
    return this.client;
  }
}
