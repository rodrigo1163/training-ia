import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BillingPortalUnavailableError } from '../billing/errors';
import { makeOrganization } from '../../../../test/factories/make-organization';
import { makeOrganizationBilling } from '../../../../test/factories/make-organization-billing';
import { InMemoryOrganizationBillingRepository } from '../../../../test/repositories/in-memory-organization-billing-repository';
import { InMemoryOrganizationRepository } from '../../../../test/repositories/in-memory-organization-repository';
import { FakePaymentProvider } from '../../../../test/stubs/fake-payment-provider';
import { CreateBillingPortalUseCase } from './create-billing-portal';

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

describe('CreateBillingPortalUseCase', () => {
  it('rejects when billing has no Stripe customer', async () => {
    const result = new CreateBillingPortalUseCase(
      new InMemoryOrganizationBillingRepository(),
      new FakePaymentProvider(),
      makeOrganizations(),
    );

    const response = await result.execute('org-1');

    expect(response.isLeft()).toBe(true);
    expect(response.value).toBeInstanceOf(BillingPortalUnavailableError);
  });

  it('creates a portal session for the organization customer', async () => {
    const billing = new InMemoryOrganizationBillingRepository();
    billing.items.set('org-1', makeOrganizationBilling({ stripeCustomerId: 'customer-1' }));
    const stripe = new FakePaymentProvider();
    const organizations = makeOrganizations();

    const result = await new CreateBillingPortalUseCase(
      billing,
      stripe,
      organizations,
    ).execute('org-1');

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({ url: 'https://stripe.example/portal' });
    expect(stripe.portalCustomers).toEqual(['customer-1']);
    expect(stripe.portalSessions).toEqual([
      {
        customerId: 'customer-1',
        organizationSlug: 'organization-1',
      },
    ]);
  });
});
