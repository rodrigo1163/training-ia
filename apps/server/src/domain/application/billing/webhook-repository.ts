export abstract class BillingWebhookRepository {
  abstract register(input: {
    eventId: string;
    type: string;
    objectId: string | null;
    receivedAt: Date;
  }): Promise<'new' | 'processed' | 'retry'>;

  abstract markProcessed(eventId: string): Promise<void>;

  abstract markFailed(eventId: string, error: string): Promise<void>;
}
