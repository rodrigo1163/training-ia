import type { BillingEvent } from './contracts/billing';

export type BillingEventListener = (event: BillingEvent) => void;

export abstract class BillingEventHub {
  abstract subscribe(orgId: string, listener: BillingEventListener): () => void;
}
