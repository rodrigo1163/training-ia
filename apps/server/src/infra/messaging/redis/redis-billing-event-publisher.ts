import { Injectable, Logger } from '@nestjs/common';

import {
  BILLING_UPDATED_CHANNEL,
  type BillingEvent,
} from '@/domain/application/messaging/contracts/billing';
import {
  BillingEventPublisher,
  type PublishBillingEventInput,
} from '@/domain/application/messaging/billing-publisher';

import { RedisService } from './redis.service';

@Injectable()
export class RedisBillingEventPublisher extends BillingEventPublisher {
  private readonly logger = new Logger(RedisBillingEventPublisher.name);

  constructor(private readonly redis: RedisService) {
    super();
  }

  async publish(input: PublishBillingEventInput): Promise<void> {
    const event: BillingEvent = {
      type: BILLING_UPDATED_CHANNEL,
      organizationId: input.organizationId,
      updatedAt: new Date().toISOString(),
      billing: input.billing,
    };

    try {
      await this.redis.client.publish(
        BILLING_UPDATED_CHANNEL,
        JSON.stringify(event),
      );
    } catch {
      this.logger.warn(
        `Failed to publish billing update for organization ${input.organizationId}`,
      );
    }
  }
}
