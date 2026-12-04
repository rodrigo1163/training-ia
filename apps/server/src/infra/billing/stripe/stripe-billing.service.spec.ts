import Stripe from 'stripe';
import type { EnvService } from '@/infra/env/env.service';
import { StripeBillingService } from './stripe-billing.service';

describe('StripeBillingService webhook events', () => {
  const webhookSecret = 'whsec_test_billing_webhook';
  const stripe = new Stripe('sk_test_billing_webhook');
  const env = {
    get: (key: string) => {
      if (key === 'STRIPE_SECRET_KEY') return 'sk_test_billing_webhook';
      if (key === 'STRIPE_WEBHOOK_SECRET') return webhookSecret;
      return '';
    },
  } as EnvService;

  it('identifies the subscription on a modern invoice.payment_failed event', async () => {
    const service = new StripeBillingService(env);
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
    const signature = stripe.webhooks.generateTestHeaderString({
      payload,
      secret: webhookSecret,
    });

    const event = await service.constructEvent(Buffer.from(payload), signature);

    expect(event.subscriptionId).toBe('sub_test');
    expect(event.customerId).toBe('cus_test');
  });
});
