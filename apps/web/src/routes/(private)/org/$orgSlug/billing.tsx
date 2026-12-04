import { createFileRoute } from '@tanstack/react-router';

import { BillingPage } from './billing/-components/billing-page';

export const Route = createFileRoute('/(private)/org/$orgSlug/billing')({
  head: () => ({ meta: [{ title: 'Billing | Training IA' }] }),
  validateSearch: (search): { checkout?: 'success' | 'cancelled' } => ({
    checkout:
      search.checkout === 'success' || search.checkout === 'cancelled'
        ? search.checkout
        : undefined,
  }),
  component: BillingRoutePage,
});

function BillingRoutePage() {
  const { orgSlug } = Route.useParams();
  const { activeOrganization } = Route.useRouteContext();
  const { checkout } = Route.useSearch();

  return (
    <BillingPage
      checkoutState={checkout}
      orgSlug={orgSlug}
      organizationId={activeOrganization.id}
    />
  );
}
