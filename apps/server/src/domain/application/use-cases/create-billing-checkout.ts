import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import {
  BillingSubscriptionAlreadyExistsError,
  BillingTrialAlreadyUsedError,
} from '../billing/errors';
import { OrganizationBillingRepository } from '../billing/billing-repository';
import { PaymentProvider } from '../payments/payment-provider';
import type {
  BillingInterval,
  BillingPlanCode,
} from '../../enterprise/value-objects/billing-plan';

const BILLING_TRIAL_DAYS = 7;

export interface CreateBillingCheckoutRequest {
  organizationId: string;
  plan: Exclude<BillingPlanCode, 'free'>;
  interval: BillingInterval;
  organizationSlug?: string;
}

type CreateBillingCheckoutResponse = Either<
  BillingSubscriptionAlreadyExistsError | BillingTrialAlreadyUsedError,
  { url: string; reused: boolean }
>;

@Injectable()
export class CreateBillingCheckoutUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly payments: PaymentProvider,
  ) {}

  async execute(
    input: CreateBillingCheckoutRequest,
  ): Promise<CreateBillingCheckoutResponse> {
    const current = await this.billing.ensureForOrganization(
      input.organizationId,
    );

    if (
      current.stripeSubscriptionId &&
      current.subscriptionStatus !== 'canceled' &&
      current.subscriptionStatus !== 'incomplete_expired'
    ) {
      return left(new BillingSubscriptionAlreadyExistsError());
    }

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const intent = await this.billing.reserveCheckoutIntent({
      organizationId: input.organizationId,
      provider: 'stripe',
      plan: input.plan,
      interval: input.interval,
      now,
      expiresAt,
    });

    if (intent.existingSessionUrl) {
      return right({ url: intent.existingSessionUrl, reused: true });
    }

    if (current.trialUsedAt !== null && intent.includeTrial) {
      return left(new BillingTrialAlreadyUsedError());
    }

    let customerId = current.stripeCustomerId;
    if (!customerId) {
      const customer = await this.payments.createCustomer({
        organizationId: input.organizationId,
      });
      customerId = customer.id;
      await this.billing.updateCustomerId(input.organizationId, customerId);
    }

    const session = await this.payments.createCheckoutSession({
      customerId,
      plan: input.plan,
      interval: input.interval,
      organizationId: input.organizationId,
      intentId: intent.intentId,
      trialDays: intent.includeTrial ? BILLING_TRIAL_DAYS : null,
      idempotencyKey: `checkout:${input.organizationId}:${intent.intentId}`,
      ...(input.organizationSlug
        ? { organizationSlug: input.organizationSlug }
        : {}),
    });

    await this.billing.attachCheckoutSession(input.organizationId, {
      intentId: intent.intentId,
      sessionId: session.id,
      url: session.url,
      expiresAt: session.expiresAt,
    });

    return right({ url: session.url, reused: false });
  }
}
