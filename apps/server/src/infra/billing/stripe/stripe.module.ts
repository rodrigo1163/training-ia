import { Module } from '@nestjs/common';
import { EnvModule } from '@/infra/env/env.module';
import { StripeBilling } from '@/domain/application/billing/stripe-billing';
import { StripeBillingService } from './stripe-billing.service';

@Module({
  imports: [EnvModule],
  providers: [
    StripeBillingService,
    { provide: StripeBilling, useExisting: StripeBillingService },
  ],
  exports: [StripeBilling],
})
export class StripeModule {}
