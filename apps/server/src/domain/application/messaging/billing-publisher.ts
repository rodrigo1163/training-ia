import type { BillingEventBilling } from './contracts/billing';

export interface PublishBillingEventInput {
  orgId: string;
  billing: BillingEventBilling;
}

export abstract class BillingEventPublisher {
  abstract publish(input: PublishBillingEventInput): Promise<void>;
}
