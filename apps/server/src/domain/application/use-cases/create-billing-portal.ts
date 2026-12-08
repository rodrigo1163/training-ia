import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BillingPortalUnavailableError } from '../billing/errors';
import { OrganizationBillingRepository } from '../billing/billing-repository';
import { PaymentProvider } from '../payments/payment-provider';
import { OrganizationRepository } from '../repositories/organization-repository';

@Injectable()
export class CreateBillingPortalUseCase {
  constructor(
    private readonly billing: OrganizationBillingRepository,
    private readonly payments: PaymentProvider,
    private readonly organizations: OrganizationRepository,
  ) {}

  async execute(
    orgId: string,
  ): Promise<
    Either<ResourceNotFoundError | BillingPortalUnavailableError, { url: string }>
  > {
    const organization = await this.organizations.findById(orgId);
    if (!organization) {
      return left(new ResourceNotFoundError());
    }

    const current = await this.billing.findByOrganizationId(orgId);
    if (!current?.stripeCustomerId) {
      return left(new BillingPortalUnavailableError());
    }

    const session = await this.payments.createPortalSession({
      customerId: current.stripeCustomerId,
      organizationSlug: organization.slug,
    });

    return right(session);
  }
}
