import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { BillingPortalUnavailableError } from '../billing/errors';
import { OrganizationBillingRepository } from '../billing/billing-repository';
import { PaymentProvider } from '../payments/payment-provider';

@Injectable()
export class CreateBillingPortalUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly payments: PaymentProvider,
  ) {}

  async execute(
    organizationId: string,
    organizationSlug?: string,
  ): Promise<Either<BillingPortalUnavailableError, { url: string }>> {
    const current = await this.billing.findByOrganizationId(organizationId);
    if (!current?.stripeCustomerId) {
      return left(new BillingPortalUnavailableError());
    }

    const session = await this.payments.createPortalSession({
      customerId: current.stripeCustomerId,
      ...(organizationSlug ? { organizationSlug } : {}),
    });

    return right(session);
  }
}
