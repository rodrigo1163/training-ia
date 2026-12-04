import { OrganizationBillingRepository } from '../../src/domain/application/billing/billing-repository';
import type {
  CheckoutIntentReservation,
  CheckoutSessionDetails,
  SubscriptionSnapshot,
} from '../../src/domain/application/billing/billing-repository';
import type { OrganizationBilling } from '../../src/domain/enterprise/entities/organization-billing';
import type {
  BillingInterval,
  BillingPlanCode,
} from '../../src/domain/enterprise/value-objects/billing-plan';
import { makeOrganizationBilling } from '../factories/make-organization-billing';
import { UniqueEntityId } from '../../src/core/entities/unique-entity-id';

export class InMemoryOrganizationBillingRepository extends OrganizationBillingRepository {
  readonly items = new Map<string, OrganizationBilling>();
  readonly checkoutReservations: Array<{
    organizationId: string;
    plan: BillingPlanCode;
    interval: BillingInterval;
    now: Date;
    expiresAt: Date;
  }> = [];
  readonly attachedSessions: Array<{
    organizationId: string;
    details: CheckoutSessionDetails;
  }> = [];
  readonly updatedCustomers: Array<{
    organizationId: string;
    customerId: string;
  }> = [];
  readonly completedCheckouts: Array<{
    organizationId: string;
    customerId: string;
    subscriptionId: string;
  }> = [];
  readonly appliedSnapshots: SubscriptionSnapshot[] = [];
  nextIntent: CheckoutIntentReservation = {
    provider: 'stripe',
    intentId: 'intent-1',
    includeTrial: true,
    plan: 'basic',
    interval: 'month',
    existingSessionId: null,
    existingSessionUrl: null,
  };

  async ensureForOrganization(organizationId: string, anchorAt?: Date) {
    let billing = this.items.get(organizationId);
    if (!billing) {
      billing = makeOrganizationBilling({
        organizationId: new UniqueEntityId(organizationId),
        quotaAnchorAt: anchorAt ?? new Date('2026-01-01T00:00:00.000Z'),
      });
      this.items.set(organizationId, billing);
    }
    return billing;
  }

  async findByOrganizationId(organizationId: string) {
    return this.items.get(organizationId) ?? null;
  }

  async findByStripeCustomerId(stripeCustomerId: string) {
    return (
      [...this.items.values()].find(
        (item) => item.stripeCustomerId === stripeCustomerId,
      ) ?? null
    );
  }

  async findByStripeSubscriptionId(stripeSubscriptionId: string) {
    return (
      [...this.items.values()].find(
        (item) => item.stripeSubscriptionId === stripeSubscriptionId,
      ) ?? null
    );
  }

  async reserveCheckoutIntent(input: {
    organizationId: string;
    provider: 'stripe' | 'mercado_pago' | 'asaas';
    plan: BillingPlanCode;
    interval: BillingInterval;
    now: Date;
    expiresAt: Date;
  }) {
    this.checkoutReservations.push(input);
    return {
      ...this.nextIntent,
      provider: input.provider,
      plan: input.plan,
      interval: input.interval,
    };
  }

  async attachCheckoutSession(
    organizationId: string,
    details: CheckoutSessionDetails,
  ) {
    this.attachedSessions.push({ organizationId, details });
  }

  async markCheckoutCompleted(
    organizationId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
  ) {
    this.completedCheckouts.push({
      organizationId,
      customerId: stripeCustomerId,
      subscriptionId: stripeSubscriptionId,
    });
  }

  async applySubscriptionSnapshot(snapshot: SubscriptionSnapshot) {
    this.appliedSnapshots.push(snapshot);
    return this.ensureForOrganization(snapshot.organizationId);
  }

  async updateCustomerId(organizationId: string, stripeCustomerId: string) {
    this.updatedCustomers.push({
      organizationId,
      customerId: stripeCustomerId,
    });
  }
}
