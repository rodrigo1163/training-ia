import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  BillingSubscriptionAlreadyExistsError,
  BillingTrialAlreadyUsedError,
} from '../billing/errors';
import { makeOrganizationBilling } from '../../../../test/factories/make-organization-billing';
import { makeOrganization } from '../../../../test/factories/make-organization';
import { InMemoryOrganizationBillingRepository } from '../../../../test/repositories/in-memory-organization-billing-repository';
import { InMemoryOrganizationRepository } from '../../../../test/repositories/in-memory-organization-repository';
import { FakePaymentProvider } from '../../../../test/stubs/fake-payment-provider';
import { CreateBillingCheckoutUseCase } from './create-billing-checkout';

function makeOrganizations() {
  const organizations = new InMemoryOrganizationRepository();
  organizations.items.push(
    makeOrganization(
      { slug: 'organization-1' },
      new UniqueEntityId('org-1'),
    ),
  );
  return organizations;
}

describe('CreateBillingCheckoutUseCase', () => {
  it('rejects checkout when the organization already has a manageable subscription', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    billing.items.set(
      'org-1',
      makeOrganizationBilling({
        organizationId: new UniqueEntityId('org-1'),
        stripeSubscriptionId: 'subscription-1',
        subscriptionStatus: 'active',
      }),
    );
    const payments = new FakePaymentProvider();
    const organizations = makeOrganizations();

    const result = await new CreateBillingCheckoutUseCase(
      billing,
      payments,
      organizations,
    ).execute({
      orgId: 'org-1',
      plan: 'basic',
      interval: 'month',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(BillingSubscriptionAlreadyExistsError);
    expect(billing.checkoutReservations).toHaveLength(0);
  });

  it('reuses an open checkout session', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    billing.nextIntent = {
      intentId: 'intent-existing',
      provider: 'stripe',
      includeTrial: false,
      plan: 'basic',
      interval: 'month',
      existingSessionId: 'session-existing',
      existingSessionUrl: 'https://stripe.example/existing',
    };
    const payments = new FakePaymentProvider();
    const organizations = makeOrganizations();

    const result = await new CreateBillingCheckoutUseCase(
      billing,
      payments,
      organizations,
    ).execute({
      orgId: 'org-1',
      plan: 'basic',
      interval: 'month',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      url: 'https://stripe.example/existing',
      reused: true,
    });
    expect(payments.createdCustomers).toHaveLength(0);
    expect(payments.checkoutSessions).toHaveLength(0);
  });

  it('creates a customer and checkout session, then stores the session details', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    billing.nextIntent.includeTrial = false;
    const payments = new FakePaymentProvider();
    const organizations = makeOrganizations();

    const result = await new CreateBillingCheckoutUseCase(
      billing,
      payments,
      organizations,
    ).execute({
      orgId: 'org-1',
      plan: 'standard',
      interval: 'year',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      url: payments.checkoutSession.url,
      reused: false,
    });
    expect(payments.createdCustomers).toEqual([{ organizationId: 'org-1' }]);
    expect(billing.updatedCustomers).toEqual([
      { organizationId: 'org-1', customerId: 'customer-created' },
    ]);
    expect(payments.checkoutSessions).toEqual([
      {
        customerId: 'customer-created',
        plan: 'standard',
        interval: 'year',
        organizationId: 'org-1',
        organizationSlug: 'organization-1',
        intentId: 'intent-1',
        trialDays: null,
        idempotencyKey: 'checkout:org-1:intent-1',
      },
    ]);
    expect(billing.attachedSessions).toEqual([
      {
        organizationId: 'org-1',
        details: {
          intentId: 'intent-1',
          sessionId: payments.checkoutSession.id,
          url: payments.checkoutSession.url,
          expiresAt: payments.checkoutSession.expiresAt,
        },
      },
    ]);
  });

  it('passes the configured seven-day trial when the reservation allows it', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    const payments = new FakePaymentProvider();
    const organizations = makeOrganizations();

    await new CreateBillingCheckoutUseCase(
      billing,
      payments,
      organizations,
    ).execute({
      orgId: 'org-1',
      plan: 'basic',
      interval: 'month',
    });

    expect(payments.checkoutSessions[0]?.trialDays).toBe(7);
  });

  it('rejects a trial after the organization already used it', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    billing.items.set(
      'org-1',
      makeOrganizationBilling({
        organizationId: new UniqueEntityId('org-1'),
        trialUsedAt: new Date('2026-01-01T00:00:00.000Z'),
      }),
    );
    const payments = new FakePaymentProvider();
    const organizations = makeOrganizations();

    const result = await new CreateBillingCheckoutUseCase(
      billing,
      payments,
      organizations,
    ).execute({
      orgId: 'org-1',
      plan: 'basic',
      interval: 'month',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(BillingTrialAlreadyUsedError);
    expect(payments.createdCustomers).toHaveLength(0);
    expect(payments.checkoutSessions).toHaveLength(0);
  });
});
