import { Injectable, Logger } from '@nestjs/common';
import { KnowledgeDescriptionStatusPublisher } from '@/domain/application/messaging/knowledge-description-status-publisher';
import type { KnowledgeDescriptionStatusEvent } from '@/domain/application/messaging/contracts/knowledge-description-status';
import { KNOWLEDGE_DESCRIPTION_STATUS_CHANNEL } from '@/domain/application/messaging/contracts/knowledge-description-status';
import { RedisService } from './redis.service';

@Injectable()
export class RedisKnowledgeDescriptionStatusPublisher extends KnowledgeDescriptionStatusPublisher {
  private readonly logger = new Logger(
    RedisKnowledgeDescriptionStatusPublisher.name,
  );

  constructor(private readonly redis: RedisService) {
    super();
  }

  async publish(input: {
    botId: string;
    status: KnowledgeDescriptionStatusEvent['status'];
    updatedAt: Date;
  }): Promise<void> {
    const event: KnowledgeDescriptionStatusEvent = {
      type: 'bot.knowledge-description.status.updated',
      botId: input.botId,
      status: input.status,
      updatedAt: input.updatedAt.toISOString(),
    };
    try {
      await this.redis.client.publish(
        KNOWLEDGE_DESCRIPTION_STATUS_CHANNEL,
        JSON.stringify(event),
      );
    } catch {
      this.logger.warn(
        `Failed to publish knowledge description status for bot ${input.botId}`,
      );
    }
  }
}
