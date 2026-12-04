import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type {
  BillingInterval,
  BillingPlanCode,
  BillingSubscriptionStatus,
} from '../value-objects/billing-plan';

export interface OrganizationBillingProps {
  organizationId: UniqueEntityId;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  contractedPlan: BillingPlanCode | null;
  billingInterval: BillingInterval | null;
  subscriptionStatus: BillingSubscriptionStatus | null;
  trialUsedAt: Date | null;
  trialEndsAt: Date | null;
  currentPeriodStart: Date | null;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  pastDueSince: Date | null;
  gracePeriodEndsAt: Date | null;
  quotaAnchorAt: Date;
  quotaAnchorDay: number;
  lastStripeEventCreatedAt: Date | null;
  activeCheckoutIntentId: string | null;
  activeCheckoutSessionId: string | null;
  activeCheckoutUrl: string | null;
  activeCheckoutPlan: BillingPlanCode | null;
  activeCheckoutInterval: BillingInterval | null;
  activeCheckoutExpiresAt: Date | null;
  activeCheckoutIncludeTrial: boolean;
  activeCheckoutStatus: 'open' | 'completed' | 'expired' | 'canceled' | null;
  createdAt: Date;
  updatedAt: Date;
}

export class OrganizationBilling extends Entity<OrganizationBillingProps> {
  get organizationId() {
    return this.props.organizationId;
  }

  get stripeCustomerId() {
    return this.props.stripeCustomerId;
  }

  get stripeSubscriptionId() {
    return this.props.stripeSubscriptionId;
  }

  get contractedPlan() {
    return this.props.contractedPlan;
  }

  get billingInterval() {
    return this.props.billingInterval;
  }

  get subscriptionStatus() {
    return this.props.subscriptionStatus;
  }

  get trialUsedAt() {
    return this.props.trialUsedAt;
  }

  get trialEndsAt() {
    return this.props.trialEndsAt;
  }

  get currentPeriodStart() {
    return this.props.currentPeriodStart;
  }

  get currentPeriodEnd() {
    return this.props.currentPeriodEnd;
  }

  get cancelAtPeriodEnd() {
    return this.props.cancelAtPeriodEnd;
  }

  get pastDueSince() {
    return this.props.pastDueSince;
  }

  get gracePeriodEndsAt() {
    return this.props.gracePeriodEndsAt;
  }

  get quotaAnchorAt() {
    return this.props.quotaAnchorAt;
  }

  get quotaAnchorDay() {
    return this.props.quotaAnchorDay;
  }

  get lastStripeEventCreatedAt() {
    return this.props.lastStripeEventCreatedAt;
  }

  get activeCheckoutIntentId() {
    return this.props.activeCheckoutIntentId;
  }

  get activeCheckoutSessionId() {
    return this.props.activeCheckoutSessionId;
  }

  get activeCheckoutUrl() {
    return this.props.activeCheckoutUrl;
  }

  get activeCheckoutPlan() {
    return this.props.activeCheckoutPlan;
  }

  get activeCheckoutInterval() {
    return this.props.activeCheckoutInterval;
  }

  get activeCheckoutExpiresAt() {
    return this.props.activeCheckoutExpiresAt;
  }

  get activeCheckoutIncludeTrial() {
    return this.props.activeCheckoutIncludeTrial;
  }

  get activeCheckoutStatus() {
    return this.props.activeCheckoutStatus;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  static create(props: OrganizationBillingProps, id?: UniqueEntityId) {
    return new OrganizationBilling(props, id);
  }
}
