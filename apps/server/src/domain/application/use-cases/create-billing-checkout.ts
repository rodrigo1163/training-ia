import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import {
  BillingSubscriptionAlreadyExistsError,
  BillingTrialAlreadyUsedError,
} from '../billing/errors';
import { OrganizationBillingRepository } from '../billing/billing-repository';
import { PaymentProvider } from '../payments/payment-provider';
import { OrganizationRepository } from '../repositories/organization-repository';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type {
  BillingInterval,
  BillingPlanCode,
} from '../../enterprise/value-objects/billing-plan';

const BILLING_TRIAL_DAYS = 7;

export interface CreateBillingCheckoutRequest {
  orgId: string;
  plan: Exclude<BillingPlanCode, 'free'>;
  interval: BillingInterval;
}

type CreateBillingCheckoutResponse = Either<
  | ResourceNotFoundError
  | BillingSubscriptionAlreadyExistsError
  | BillingTrialAlreadyUsedError,
  { url: string; reused: boolean }
>;

@Injectable()
export class CreateBillingCheckoutUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly payments: PaymentProvider,
    private readonly organizations: OrganizationRepository,
  ) {}

  async execute(
    input: CreateBillingCheckoutRequest,
  ): Promise<CreateBillingCheckoutResponse> {
    const organization = await this.organizations.findById(input.orgId);
    if (!organization) {
      return left(new ResourceNotFoundError());
    }

    const current = await this.billing.ensureForOrganization(
      input.orgId,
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
      organizationId: input.orgId,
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
        organizationId: input.orgId,
      });
      customerId = customer.id;
      await this.billing.updateCustomerId(input.orgId, customerId);
    }

    const session = await this.payments.createCheckoutSession({
      customerId,
      plan: input.plan,
      interval: input.interval,
      organizationId: input.orgId,
      intentId: intent.intentId,
      trialDays: intent.includeTrial ? BILLING_TRIAL_DAYS : null,
      idempotencyKey: `checkout:${input.orgId}:${intent.intentId}`,
      organizationSlug: organization.slug,
    });

    await this.billing.attachCheckoutSession(input.orgId, {
      intentId: intent.intentId,
      sessionId: session.id,
      url: session.url,
      expiresAt: session.expiresAt,
    });

    return right({ url: session.url, reused: false });
  }
}
