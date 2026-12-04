import { Injectable } from '@nestjs/common';
import { BillingPortalUnavailableError } from '../billing/errors';
import { OrganizationBillingRepository } from '../billing/billing-repository';
import { StripeBilling } from '../billing/stripe-billing';

@Injectable()
export class CreateBillingPortalUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly stripe: StripeBilling,
  ) {}

  async execute(organizationId: string) {
    const current = await this.billing.findByOrganizationId(organizationId);
    if (!current?.stripeCustomerId) {
      throw new BillingPortalUnavailableError();
    }

    return this.stripe.createPortalSession({
      customerId: current.stripeCustomerId,
    });
  }
}
