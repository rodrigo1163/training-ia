import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BillingPolicy } from '../billing/billing-policy';
import {
  OrganizationBillingRepository,
  type SubscriptionSnapshot,
} from '../billing/billing-repository';
import { PaymentProvider } from '../payments/payment-provider';
import type {
  PaymentEvent,
  PaymentSubscription,
} from '../payments/payment-provider';
import { BillingWebhookRepository } from '../billing/webhook-repository';
import {
  isBillingInterval,
  isBillingPlan,
  isBillingSubscriptionStatus,
} from '../../enterprise/value-objects/billing-plan';
import { BillingEventPublisher } from '../messaging/billing-publisher';
import { GetBillingUseCase, toBillingEventBilling } from './get-billing';
import { InvalidWebhookSignatureError } from '../payments/errors/invalid-webhook-signature-error';

type HandleStripeWebhookResult = {
  received: true;
  duplicate?: boolean;
  ignored?: boolean;
};

type HandleStripeWebhookResponse = Either<
  InvalidWebhookSignatureError,
  HandleStripeWebhookResult
>;

export interface HandleStripeWebhookRequest {
  rawBody: Buffer;
  signature: string;
}

@Injectable()
export class HandleStripeWebhookUseCase {
  constructor(
    private readonly payments: PaymentProvider,
    private readonly billing: OrganizationBillingRepository,
    private readonly events: BillingWebhookRepository,
    private readonly policy: BillingPolicy,
    private readonly billingEvents: BillingEventPublisher,
    private readonly getBilling: GetBillingUseCase,
  ) {}

  async execute({
    rawBody,
    signature,
  }: HandleStripeWebhookRequest): Promise<HandleStripeWebhookResponse> {
    let event: PaymentEvent;

    try {
      event = await this.payments.parseWebhookEvent(rawBody, signature);
    } catch (error) {
      if (error instanceof InvalidWebhookSignatureError) {
        return left(error);
      }

      throw error;
    }

    const registration = await this.events.register({
      provider: 'stripe',
      eventId: event.id,
      type: event.type,
      objectId: event.objectId,
      receivedAt: event.createdAt,
    });

    if (registration === 'processed')
      return right({ received: true, duplicate: true });

    try {
      const current = await this.findBilling(
        event.orgId,
        event.customerId,
        event.subscriptionId,
      );
      if (!current) {
        await this.events.markProcessed('stripe', event.id);
        return right({ received: true, ignored: true });
      }

      if (
        event.type === 'checkout.session.completed' &&
        event.customerId &&
        event.subscriptionId
      ) {
        await this.billing.markCheckoutCompleted(
          current.organizationId.toString(),
          event.customerId,
          event.subscriptionId,
        );
      }

      const subscription = event.subscriptionId
        ? await this.payments.retrieveSubscription(event.subscriptionId)
        : null;
      if (!subscription && !isSubscriptionLifecycleEvent(event.type)) {
        await this.events.markProcessed('stripe', event.id);
        return right({ received: true, ignored: true });
      }
      const snapshot = this.buildSnapshot(current, event, subscription);

      await this.billing.applySubscriptionSnapshot(snapshot);
      const projection = await this.getBilling.getProjection(
        current.organizationId.toString(),
      );
      await this.events.markProcessed('stripe', event.id);

      await this.billingEvents.publish({
        orgId: current.organizationId.toString(),
        billing: toBillingEventBilling(projection),
      });

      return right({ received: true, duplicate: false });
    } catch (error) {
      await this.events.markFailed(
        'stripe',
        event.id,
        error instanceof Error ? error.message : String(error),
      );
      throw error;
    }
  }

  private async findBilling(
    orgId: string | null,
    customerId: string | null,
    subscriptionId: string | null,
  ) {
    if (orgId) {
      return this.billing.findByOrganizationId(orgId);
    }
    if (subscriptionId) {
      const billing =
        await this.billing.findByStripeSubscriptionId(subscriptionId);
      if (billing) return billing;
    }
    if (customerId) {
      return this.billing.findByStripeCustomerId(customerId);
    }
    return null;
  }

  private buildSnapshot(
    current: Awaited<
      ReturnType<OrganizationBillingRepository['ensureForOrganization']>
    >,
    event: PaymentEvent,
    subscription: PaymentSubscription | null,
  ): SubscriptionSnapshot {
    if (!subscription) {
      return {
        provider: 'stripe',
        orgId: current.organizationId.toString(),
        stripeCustomerId: event.customerId ?? current.stripeCustomerId,
        stripeSubscriptionId:
          event.subscriptionId ?? current.stripeSubscriptionId,
        plan: null,
        interval: null,
        status: 'canceled',
        trialEndsAt: null,
        currentPeriodStart: current.currentPeriodStart,
        currentPeriodEnd: current.currentPeriodEnd,
        cancelAtPeriodEnd: false,
        pastDueSince: null,
        gracePeriodEndsAt: null,
        eventCreatedAt: event.createdAt,
      };
    }

    if (!subscription.plan || !subscription.interval) {
      throw new Error(
        'O price da assinatura não está mapeado no catálogo local.',
      );
    }

    const rawStatus =
      event.type === 'invoice.payment_failed'
        ? 'past_due'
        : subscription.status;
    const status = isBillingSubscriptionStatus(rawStatus)
      ? rawStatus
      : 'incomplete';
    const pastDueSince =
      status === 'past_due' ? (current.pastDueSince ?? event.createdAt) : null;
    const gracePeriodEndsAt = pastDueSince
      ? new Date(
          pastDueSince.getTime() +
            this.policy.pastDueGraceDays * 24 * 60 * 60 * 1000,
        )
      : null;

    return {
      provider: 'stripe' as const,
      orgId: current.organizationId.toString(),
      stripeCustomerId: subscription.customerId,
      stripeSubscriptionId: subscription.id,
      plan: isBillingPlan(subscription.plan) ? subscription.plan : null,
      interval: isBillingInterval(subscription.interval)
        ? subscription.interval
        : null,
      status,
      trialEndsAt: subscription.trialEnd,
      currentPeriodStart: subscription.currentPeriodStart,
      currentPeriodEnd: subscription.currentPeriodEnd,
      cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
      pastDueSince,
      gracePeriodEndsAt,
      eventCreatedAt: event.createdAt,
    };
  }
}

function isSubscriptionLifecycleEvent(type: string) {
  return (
    type === 'customer.subscription.deleted' ||
    type === 'customer.subscription.paused'
  );
}
