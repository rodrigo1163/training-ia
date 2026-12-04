import Stripe from 'stripe';
import type { EnvService } from '@/infra/env/env.service';
import { InvalidWebhookSignatureError } from '@/domain/application/payments/errors/invalid-webhook-signature-error';
import { StripePaymentProvider, StripeNotConfiguredError } from './stripe-payment-provider';
import { StripePriceCatalog } from './stripe-price-catalog';

describe('StripePaymentProvider webhook parsing', () => {
  const webhookSecret = 'whsec_test_billing_webhook';
  const stripe = new Stripe('sk_test_billing_webhook');
  const env = {
    get: (key: string) => {
      if (key === 'STRIPE_SECRET_KEY') return 'sk_test_billing_webhook';
      if (key === 'STRIPE_WEBHOOK_SECRET') return webhookSecret;
      if (key === 'STRIPE_PRICE_FREE_MONTH') return 'price_free_month';
      return '';
    },
  } as EnvService;

  it('identifies a subscription on a modern invoice.payment_failed event', async () => {
    const provider = new StripePaymentProvider(env);
    const payload = JSON.stringify({
      id: 'evt_failed_invoice',
      type: 'invoice.payment_failed',
      created: 1_700_000_000,
      data: {
        object: {
          id: 'in_failed_invoice',
          customer: 'cus_test',
          parent: {
            type: 'subscription_details',
            subscription_details: { subscription: 'sub_test' },
          },
        },
      },
    });
    const signature = stripe.webhooks.generateTestHeaderString({ payload, secret: webhookSecret });

    const event = await provider.parseWebhookEvent(Buffer.from(payload), signature);

    expect(event.subscriptionId).toBe('sub_test');
    expect(event.customerId).toBe('cus_test');
  });

  it('converts only Stripe signature verification failures to the application error', async () => {
    const provider = new StripePaymentProvider(env);

    await expect(provider.parseWebhookEvent(Buffer.from('{}'), 'invalid'))
      .rejects.toBeInstanceOf(InvalidWebhookSignatureError);
  });

  it('reports missing webhook configuration separately', async () => {
    const provider = new StripePaymentProvider({
      get: (key: string) => key === 'STRIPE_SECRET_KEY' ? 'sk_test_billing_webhook' : '',
    } as EnvService);

    await expect(provider.parseWebhookEvent(Buffer.from('{}'), 'signature'))
      .rejects.toBeInstanceOf(StripeNotConfiguredError);
  });
});

describe('StripePriceCatalog', () => {
  it('keeps Free price mappings available for existing subscription reconciliation', () => {
    const catalog = new StripePriceCatalog({
      get: (key: string) => key === 'STRIPE_PRICE_FREE_MONTH' ? 'price_free_month' : '',
    } as EnvService);

    expect(catalog.identifyPrice('price_free_month')).toEqual({ plan: 'free', interval: 'month' });
    expect(catalog.identifyPrice('price_unknown')).toBeNull();
    expect(() => catalog.resolvePriceId('basic', 'month')).toThrow('Price ID não configurado');
  });
});
