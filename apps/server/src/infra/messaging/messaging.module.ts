import { Module } from '@nestjs/common';
import { DocumentStatusEventHub } from '@/domain/application/messaging/document-status-events';
import { DocumentStatusPublisher } from '@/domain/application/messaging/document-status-publisher';
import { DocumentProcessingPublisher } from '@/domain/application/messaging/document-processing-publisher';
import { EnvModule } from '@/infra/env/env.module';
import { RabbitMqService } from './rabbitmq/rabbitmq.service';
import { RabbitMqDocumentProcessingPublisher } from './rabbitmq/rabbitmq-document-processing-publisher';
import { RedisService } from './redis/redis.service';
import { RedisDocumentStatusEventHub } from './redis/redis-document-status-event-hub';
import { RedisDocumentStatusPublisher } from './redis/redis-document-status-publisher';
import { KnowledgeDescriptionPublisher } from '@/domain/application/messaging/knowledge-description-publisher';
import { RabbitMqKnowledgeDescriptionPublisher } from './rabbitmq/rabbitmq-knowledge-description-publisher';
import { KnowledgeDescriptionStatusEventHub } from '@/domain/application/messaging/knowledge-description-status-events';
import { KnowledgeDescriptionStatusPublisher } from '@/domain/application/messaging/knowledge-description-status-publisher';
import { RedisKnowledgeDescriptionStatusPublisher } from './redis/redis-knowledge-description-status-publisher';
import { RedisKnowledgeDescriptionStatusEventHub } from './redis/redis-knowledge-description-status-event-hub';

@Module({
  imports: [EnvModule],
  providers: [
    RedisService,
    RedisDocumentStatusEventHub,
    RedisDocumentStatusPublisher,
    RedisKnowledgeDescriptionStatusPublisher,
    RedisKnowledgeDescriptionStatusEventHub,
    RabbitMqService,
    RabbitMqDocumentProcessingPublisher,
    RabbitMqKnowledgeDescriptionPublisher,
    {
      provide: DocumentStatusEventHub,
      useExisting: RedisDocumentStatusEventHub,
    },
    {
      provide: KnowledgeDescriptionStatusEventHub,
      useExisting: RedisKnowledgeDescriptionStatusEventHub,
    },
    {
      provide: KnowledgeDescriptionStatusPublisher,
      useExisting: RedisKnowledgeDescriptionStatusPublisher,
    },
    {
      provide: DocumentStatusPublisher,
      useExisting: RedisDocumentStatusPublisher,
    },
    {
      provide: DocumentProcessingPublisher,
      useExisting: RabbitMqDocumentProcessingPublisher,
    },
    {
      provide: KnowledgeDescriptionPublisher,
      useExisting: RabbitMqKnowledgeDescriptionPublisher,
    },
  ],
  exports: [
    DocumentStatusEventHub,
    KnowledgeDescriptionStatusEventHub,
    KnowledgeDescriptionStatusPublisher,
    DocumentStatusPublisher,
    DocumentProcessingPublisher,
    KnowledgeDescriptionPublisher,
    RabbitMqService,
  ],
})
export class MessagingModule {}
