import type { BillingEvent } from './contracts/billing';

export type BillingEventListener = (event: BillingEvent) => void;

export abstract class BillingEventHub {
  abstract subscribe(
    organizationId: string,
    listener: BillingEventListener,
  ): () => void;
}
