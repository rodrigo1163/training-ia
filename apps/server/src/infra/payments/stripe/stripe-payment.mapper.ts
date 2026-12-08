import Stripe from 'stripe';
import type {
  PaymentCheckoutSession,
  PaymentEvent,
  PaymentSubscription,
} from '@/domain/application/payments/payment-provider';
import type { StripePriceCatalog } from './stripe-price-catalog';

export class StripePaymentMapper {
  static toCheckoutSession(
    session: Stripe.Checkout.Session,
  ): PaymentCheckoutSession {
    if (!session.url) throw new Error('Stripe não retornou a URL do Checkout.');
    return {
      id: session.id,
      url: session.url,
      expiresAt: fromUnixTimestamp(session.expires_at),
    };
  }

  static toSubscription(
    subscription: Stripe.Subscription,
    catalog: StripePriceCatalog,
  ): PaymentSubscription {
    const item = subscription.items.data[0];
    const priceId = resourceId(item?.price) ?? null;
    const price = priceId ? catalog.identifyPrice(priceId) : null;
    const customerId = resourceId(subscription.customer);
    if (!customerId)
      throw new Error('Stripe não retornou o identificador do cliente.');

    return {
      id: subscription.id,
      customerId,
      priceId,
      plan: price?.plan ?? null,
      interval: price?.interval ?? null,
      status: subscription.status,
      trialEnd: fromOptionalUnixTimestamp(subscription.trial_end),
      currentPeriodStart: fromOptionalUnixTimestamp(item?.current_period_start),
      currentPeriodEnd: fromOptionalUnixTimestamp(item?.current_period_end),
      cancelAtPeriodEnd: subscription.cancel_at_period_end,
      canceledAt: fromOptionalUnixTimestamp(subscription.canceled_at),
    };
  }

  static toPaymentEvent(event: Stripe.Event): PaymentEvent {
    const object = asRecord(event.data.object) ?? {};
    const metadata = asRecord(object.metadata) ?? {};
    const parent = asRecord(object.parent);
    const subscriptionDetails = asRecord(parent?.subscription_details);
    const subscription =
      object.subscription ?? subscriptionDetails?.subscription;
    const objectId = stringValue(object.id);
    const isCheckoutEvent = event.type.startsWith('checkout.session.');
    const isSubscriptionEvent = event.type.startsWith('customer.subscription.');

    return {
      id: event.id,
      type: event.type,
      createdAt: fromUnixTimestamp(event.created),
      objectId,
      orgId:
        stringValue(metadata.organizationId) ??
        stringValue(object.client_reference_id),
      checkoutSessionId: isCheckoutEvent ? objectId : null,
      subscriptionId:
        resourceId(subscription) ?? (isSubscriptionEvent ? objectId : null),
      customerId: resourceId(object.customer),
    };
  }
}

function fromUnixTimestamp(timestamp: number) {
  return new Date(timestamp * 1000);
}

function fromOptionalUnixTimestamp(timestamp: number | null | undefined) {
  return timestamp ? fromUnixTimestamp(timestamp) : null;
}

function resourceId(value: unknown): string | null {
  if (typeof value === 'string') return value;
  return stringValue(asRecord(value)?.id);
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : null;
}

function stringValue(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}
