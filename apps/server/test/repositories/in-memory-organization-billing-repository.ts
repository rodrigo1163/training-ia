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
    orgId: string;
    plan: BillingPlanCode;
    interval: BillingInterval;
    now: Date;
    expiresAt: Date;
  }> = [];
  readonly attachedSessions: Array<{
    orgId: string;
    details: CheckoutSessionDetails;
  }> = [];
  readonly updatedCustomers: Array<{
    orgId: string;
    customerId: string;
  }> = [];
  readonly completedCheckouts: Array<{
    orgId: string;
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

  async ensureForOrganization(orgId: string, anchorAt?: Date) {
    let billing = this.items.get(orgId);
    if (!billing) {
      billing = makeOrganizationBilling({
        organizationId: new UniqueEntityId(orgId),
        quotaAnchorAt: anchorAt ?? new Date('2026-01-01T00:00:00.000Z'),
      });
      this.items.set(orgId, billing);
    }
    return billing;
  }

  async findByOrganizationId(orgId: string) {
    return this.items.get(orgId) ?? null;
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
    orgId: string;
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

  async attachCheckoutSession(orgId: string, details: CheckoutSessionDetails) {
    this.attachedSessions.push({ orgId, details });
  }

  async markCheckoutCompleted(
    orgId: string,
    stripeCustomerId: string,
    stripeSubscriptionId: string,
  ) {
    this.completedCheckouts.push({
      orgId,
      customerId: stripeCustomerId,
      subscriptionId: stripeSubscriptionId,
    });
  }

  async applySubscriptionSnapshot(snapshot: SubscriptionSnapshot) {
    this.appliedSnapshots.push(snapshot);
    return this.ensureForOrganization(snapshot.orgId);
  }

  async updateCustomerId(orgId: string, stripeCustomerId: string) {
    this.updatedCustomers.push({
      orgId,
      customerId: stripeCustomerId,
    });
  }
}
