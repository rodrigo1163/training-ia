import { Injectable } from '@nestjs/common';
import { BillingPortalUnavailableError } from '../billing/errors';
import { OrganizationBillingRepository } from '../billing/billing-repository';
import { PaymentProvider } from '../payments/payment-provider';

@Injectable()
export class CreateBillingPortalUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly payments: PaymentProvider,
  ) {}

  async execute(organizationId: string, organizationSlug?: string) {
    const current = await this.billing.findByOrganizationId(organizationId);
    if (!current?.stripeCustomerId) {
      throw new BillingPortalUnavailableError();
    }

    return this.payments.createPortalSession({
      customerId: current.stripeCustomerId,
      ...(organizationSlug ? { organizationSlug } : {}),
    });
  }
}
