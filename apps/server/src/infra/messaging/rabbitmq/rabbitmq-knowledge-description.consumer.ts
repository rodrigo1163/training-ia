import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';

import type { ConsumeMessage } from 'amqplib';

import { GenerateKnowledgeDescriptionUseCase } from '@/domain/application/use-cases/generate-knowledge-description';
import {
  KNOWLEDGE_DESCRIPTION_QUEUE,
  knowledgeDescriptionMessageSchema,
} from '@/domain/application/messaging/contracts/knowledge-description';
import { RabbitMqService } from './rabbitmq.service';

@Injectable()
export class RabbitMqKnowledgeDescriptionConsumer implements OnModuleInit {
  private readonly logger = new Logger(
    RabbitMqKnowledgeDescriptionConsumer.name,
  );

  constructor(
    private readonly rabbitMq: RabbitMqService,
    private readonly generateKnowledgeDescription: GenerateKnowledgeDescriptionUseCase,
  ) {}

  async onModuleInit(): Promise<void> {
    const channel = await this.rabbitMq.getConsumerChannel();

    await channel.assertQueue(KNOWLEDGE_DESCRIPTION_QUEUE, { durable: true });
    await channel.prefetch(1);
    await channel.consume(KNOWLEDGE_DESCRIPTION_QUEUE, (message) => {
      void this.handleMessage(message);
    });
  }

  private async handleMessage(message: ConsumeMessage | null): Promise<void> {
    if (!message) {
      return;
    }

    const channel = await this.rabbitMq.getConsumerChannel();
    const parsedMessage = knowledgeDescriptionMessageSchema.safeParse(
      this.parsePayload(message),
    );

    if (!parsedMessage.success) {
      this.logger.warn('Discarding an invalid knowledge description message');
      channel.ack(message);
      return;
    }

    try {
      await this.generateKnowledgeDescription.execute(
        parsedMessage.data.botId,
        parsedMessage.data.executionId,
      );
      channel.ack(message);
    } catch (error) {
      this.logger.error(
        `Knowledge description job failed for bot ${parsedMessage.data.botId}`,
        error,
      );
      channel.ack(message);
    }
  }

  private parsePayload(message: ConsumeMessage): unknown {
    try {
      return JSON.parse(message.content.toString('utf8'));
    } catch {
      return null;
    }
  }
}
