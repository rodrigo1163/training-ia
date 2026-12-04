import {
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';

import {
  BillingEventHub,
  type BillingEventListener,
} from '@/domain/application/messaging/billing-events';
import {
  BILLING_UPDATED_CHANNEL,
  billingEventSchema,
  type BillingEvent,
} from '@/domain/application/messaging/contracts/billing';

import { RedisService } from './redis.service';

@Injectable()
export class RedisBillingEventHub
  extends BillingEventHub
  implements OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(RedisBillingEventHub.name);
  private readonly listenersByOrganizationId = new Map<
    string,
    Set<BillingEventListener>
  >();

  constructor(private readonly redis: RedisService) {
    super();
  }

  async onModuleInit(): Promise<void> {
    await this.redis.subscriber.subscribe(BILLING_UPDATED_CHANNEL);
    this.redis.subscriber.on('message', this.handleMessage);
  }

  subscribe(
    organizationId: string,
    listener: BillingEventListener,
  ): () => void {
    const listeners =
      this.listenersByOrganizationId.get(organizationId) ??
      new Set<BillingEventListener>();

    listeners.add(listener);
    this.listenersByOrganizationId.set(organizationId, listeners);

    return () => {
      listeners.delete(listener);

      if (listeners.size === 0) {
        this.listenersByOrganizationId.delete(organizationId);
      }
    };
  }

  async onApplicationShutdown(): Promise<void> {
    this.redis.subscriber.off('message', this.handleMessage);
    this.listenersByOrganizationId.clear();
  }

  private readonly handleMessage = (
    channel: string,
    payload: string,
  ): void => {
    if (channel !== BILLING_UPDATED_CHANNEL) {
      return;
    }

    const parsedEvent = billingEventSchema.safeParse(this.parsePayload(payload));

    if (!parsedEvent.success) {
      this.logger.warn('Discarding an invalid billing event');
      return;
    }

    const listeners = this.listenersByOrganizationId.get(
      parsedEvent.data.organizationId,
    );

    if (!listeners) {
      return;
    }

    for (const listener of listeners) {
      listener(parsedEvent.data);
    }
  };

  private parsePayload(payload: string): unknown {
    try {
      return JSON.parse(payload) as BillingEvent;
    } catch {
      return null;
    }
  }
}
