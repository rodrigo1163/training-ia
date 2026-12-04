import { Module } from '@nestjs/common';
import { EnvModule } from '@/infra/env/env.module';
import { PaymentProvider } from '@/domain/application/payments/payment-provider';
import { StripePaymentProvider } from './stripe-payment-provider';

@Module({
  imports: [EnvModule],
  providers: [
    StripePaymentProvider,
    { provide: PaymentProvider, useExisting: StripePaymentProvider },
  ],
  exports: [PaymentProvider],
})
export class StripeModule {}
