import type { PaymentProviderType } from '../payments/payment-provider';

export abstract class BillingWebhookRepository {
  abstract register(input: {
    provider: PaymentProviderType;
    eventId: string;
    type: string;
    objectId: string | null;
    receivedAt: Date;
  }): Promise<'new' | 'processed' | 'retry'>;

  abstract markProcessed(
    provider: PaymentProviderType,
    eventId: string,
  ): Promise<void>;

  abstract markFailed(
    provider: PaymentProviderType,
    eventId: string,
    error: string,
  ): Promise<void>;
}
