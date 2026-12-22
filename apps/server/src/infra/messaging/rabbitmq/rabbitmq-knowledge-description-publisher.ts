import { Injectable } from '@nestjs/common';
import { KnowledgeDescriptionPublisher } from '@/domain/application/messaging/knowledge-description-publisher';
import { KNOWLEDGE_DESCRIPTION_QUEUE } from '@/domain/application/messaging/contracts/knowledge-description';
import { RabbitMqService } from './rabbitmq.service';

@Injectable()
export class RabbitMqKnowledgeDescriptionPublisher extends KnowledgeDescriptionPublisher {
  constructor(private readonly rabbit: RabbitMqService) {
    super();
  }
  async publish(botId: string, executionId: string): Promise<void> {
    await this.rabbit.publish(KNOWLEDGE_DESCRIPTION_QUEUE, {
      botId,
      executionId,
    });
  }
}
