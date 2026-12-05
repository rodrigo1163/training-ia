import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import Stripe from 'stripe';
import { vi } from 'vitest';
import { AppModule } from '@/infra/app.module';
import { PaymentProvider } from '@/domain/application/payments/payment-provider';
import type { PaymentSubscription } from '@/domain/application/payments/payment-provider';
import { StripePaymentProvider } from '@/infra/payments/stripe/stripe-payment-provider';
import { EnvService } from '@/infra/env/env.service';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import {
  createAuthenticatedTestContext,
  type AuthenticatedTestContext,
} from '../../../../test/e2e/helpers/auth';

const webhookSecret = 'whsec_billing_e2e_only';
const customerId = 'cus_billing_e2e';
const subscriptionId = 'sub_billing_e2e';
const checkoutSessionId = 'cs_billing_e2e';
const webhookEventId = 'evt_billing_e2e';
const stripeClient = new Stripe('sk_test_billing_e2e_only');

describe('Billing flow (E2E)', () => {
  let app: INestApplication;
  let auth: AuthenticatedTestContext;
  let prisma: PrismaService;

  const webhookAdapter = new StripePaymentProvider({
    get: (key: string) => {
      if (key === 'STRIPE_SECRET_KEY') return 'sk_test_billing_e2e_only';
      if (key === 'STRIPE_WEBHOOK_SECRET') return webhookSecret;
      return '';
    },
  } as EnvService);

  const trialEnd = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const stripeBilling = {
    createCustomer: vi.fn(async () => ({ id: customerId })),
    createCheckoutSession: vi.fn(async () => ({
      id: checkoutSessionId,
      url: `https://checkout.stripe.com/c/pay/${checkoutSessionId}`,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
    })),
    createPortalSession: vi.fn(async () => ({
      url: 'https://billing.stripe.com/p/session/e2e',
    })),
    retrieveSubscription: vi.fn(async (): Promise<PaymentSubscription> => ({
      id: subscriptionId,
      customerId,
      priceId: 'price_standard_month_e2e',
      plan: 'standard',
      interval: 'month',
      status: 'trialing',
      trialEnd,
      currentPeriodStart: new Date(),
      currentPeriodEnd: periodEnd,
      cancelAtPeriodEnd: false,
      canceledAt: null,
    })),
    cancelSubscriptionImmediately: vi.fn(async () => {}),
    parseWebhookEvent: (rawBody: Buffer, signature: string) =>
      webhookAdapter.parseWebhookEvent(rawBody, signature),
    getPlanPrices: vi.fn(async () => ({
      basic: {
        month: { amount: 1000, currency: 'brl' },
        year: { amount: 10000, currency: 'brl' },
      },
      standard: {
        month: { amount: 2000, currency: 'brl' },
        year: { amount: 20000, currency: 'brl' },
      },
      premium: {
        month: { amount: 3000, currency: 'brl' },
        year: { amount: 30000, currency: 'brl' },
      },
      enterprise: {
        month: { amount: 4000, currency: 'brl' },
        year: { amount: 40000, currency: 'brl' },
      },
    })),
  } satisfies PaymentProvider;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PaymentProvider)
      .useValue(stripeBilling)
      .compile();

    app = moduleRef.createNestApplication({ rawBody: true });
    prisma = moduleRef.get(PrismaService);
    await app.init();
    auth = await createAuthenticatedTestContext(app);
  });

  afterAll(async () => {
    await app?.close();
  });

  test('Checkout, signed webhook and billing query activate one trial', async () => {
    const path = `/organization/${auth.organization.slug}/billing`;

    const freeBilling = await auth.agent.get(path).expect(200);
    expect(freeBilling.body).toMatchObject({
      billing: {
        effectivePlan: 'free',
        limits: { maxBots: 1, maxSources: 25, monthlyMessages: 150 },
        trial: { used: false },
        canManageBilling: true,
      },
    });

    const checkout = await auth.agent
      .post(`${path}/checkout`)
      .send({ plan: 'standard', interval: 'month' });
    expect(checkout.status, JSON.stringify(checkout.body)).toBe(201);

    expect(checkout.body).toEqual({
      checkout: {
        url: `https://checkout.stripe.com/c/pay/${checkoutSessionId}`,
        reused: false,
      },
    });
    expect(stripeBilling.createCheckoutSession).toHaveBeenCalledWith(
      expect.objectContaining({
        customerId,
        organizationId: auth.organization.id,
        plan: 'standard',
        interval: 'month',
        trialDays: 7,
        idempotencyKey: expect.stringContaining(auth.organization.id),
      }),
    );

    const beforeCompletion = await prisma.organizationBilling.findUniqueOrThrow(
      {
        where: { organizationId: auth.organization.id },
      },
    );
    expect(beforeCompletion.trialUsedAt).toBeNull();

    const billingEvents = openBillingEvents(auth.agent, `${path}/events`);
    await billingEvents.connected;

    const payload = JSON.stringify({
      id: webhookEventId,
      object: 'event',
      type: 'checkout.session.completed',
      created: Math.floor(Date.now() / 1000),
      data: {
        object: {
          id: checkoutSessionId,
          object: 'checkout.session',
          client_reference_id: auth.organization.id,
          metadata: { organizationId: auth.organization.id },
          customer: customerId,
          subscription: subscriptionId,
        },
      },
    });
    const signature = stripeClient.webhooks.generateTestHeaderString({
      payload,
      secret: webhookSecret,
    });

    await auth.agent
      .post('/webhooks/stripe')
      .set('Content-Type', 'application/json')
      .set('stripe-signature', 'invalid')
      .send(payload)
      .expect(400);

    const webhook = await auth.agent
      .post('/webhooks/stripe')
      .set('Content-Type', 'application/json')
      .set('stripe-signature', signature)
      .send(payload)
      .expect(201);
    expect(webhook.body).toEqual({
      webhook: { received: true, duplicate: false },
    });

    const billingEvent = await billingEvents.updated;
    expect(billingEvent).toMatchObject({
      type: 'billing.updated',
      organizationId: auth.organization.id,
      billing: {
        effectivePlan: 'standard',
        contractedPlan: 'standard',
        status: 'trialing',
        billingInterval: 'month',
        limits: { maxBots: 2, maxSources: 570, monthlyMessages: 1500 },
      },
    });

    const billing = await auth.agent.get(path).expect(200);
    expect(billing.body).toMatchObject({
      billing: {
        effectivePlan: 'standard',
        contractedPlan: 'standard',
        status: 'trialing',
        billingInterval: 'month',
        trial: { used: true },
        limits: { maxBots: 2, maxSources: 570, monthlyMessages: 1500 },
        usage: { bots: 0, sources: 0, messages: 0 },
        available: { bots: 2, sources: 570, messages: 1500 },
        canManageBilling: true,
      },
    });
    expect(billing.body.billing.trial.endsAt).toBe(trialEnd.toISOString());
    expect(billing.body.billing.currentPeriod.quotaEnd).toEqual(expect.any(String));

    const repeatedWebhook = await auth.agent
      .post('/webhooks/stripe')
      .set('Content-Type', 'application/json')
      .set('stripe-signature', signature)
      .send(payload)
      .expect(201);
    expect(repeatedWebhook.body).toEqual({
      webhook: { received: true, duplicate: true },
    });
    expect(stripeBilling.retrieveSubscription).toHaveBeenCalledTimes(1);

    const storedEvent = await prisma.billingWebhookEvent.findUniqueOrThrow({
      where: {
        provider_externalEventId: {
          provider: 'STRIPE',
          externalEventId: webhookEventId,
        },
      },
    });
    expect(storedEvent.status).toBe('PROCESSED');
    expect(storedEvent.attempts).toBe(1);

    await auth.agent
      .post(`${path}/checkout`)
      .send({ plan: 'basic', interval: 'year' })
      .expect(409);
    expect(stripeBilling.createCheckoutSession).toHaveBeenCalledTimes(1);
  });
});

function openBillingEvents(
  agent: AuthenticatedTestContext['agent'],
  path: string,
) {
  let connectedResolve!: () => void;
  let connectedReject!: (error: Error) => void;
  let updatedResolve!: (event: unknown) => void;
  let updatedReject!: (error: Error) => void;
  let settled = false;

  const connected = new Promise<void>((resolve, reject) => {
    connectedResolve = resolve;
    connectedReject = reject;
  });
  const updated = new Promise<unknown>((resolve, reject) => {
    updatedResolve = resolve;
    updatedReject = reject;
  });
  const eventRequest = agent.get(path).buffer(false);

  eventRequest.on('response', (response) => {
    response.setEncoding('utf8');
    let buffer = '';

    response.on('data', (chunk: string) => {
      buffer += chunk;
      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? '';

      for (const frame of frames) {
        const eventType = frame.match(/^event: (.+)$/m)?.[1];
        const data = frame.match(/^data: (.+)$/m)?.[1];
        if (!eventType || !data) continue;

        let payload: unknown;
        try {
          payload = JSON.parse(data) as unknown;
        } catch {
          continue;
        }

        if (eventType === 'connected') {
          connectedResolve();
        }
        if (eventType === 'billing.updated' && !settled) {
          settled = true;
          updatedResolve(payload);
          eventRequest.abort();
        }
      }
    });
    response.on('error', (error: Error) => {
      if (!settled) {
        connectedReject(error);
        updatedReject(error);
      }
    });
  });

  eventRequest.end((error: Error | null) => {
    if (error && !settled) {
      connectedReject(error);
      updatedReject(error);
    }
  });

  return { connected, updated };
}
