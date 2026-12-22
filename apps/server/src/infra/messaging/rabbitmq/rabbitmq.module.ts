import { Module } from '@nestjs/common';

import { ProcessDocumentUseCase } from '@/domain/application/use-cases/process-document';
import { AiModule } from '@/infra/ai/openrouter/ai.module';
import { ContentModule } from '@/infra/content/content.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { MessagingModule } from '@/infra/messaging/messaging.module';
import { RabbitMqProcessDocumentConsumer } from '@/infra/messaging/rabbitmq/rabbitmq-process-document.consumer';
import { StorageModule } from '@/infra/http/storage/storage.module';
import { GenerateKnowledgeDescriptionUseCase } from '@/domain/application/use-cases/generate-knowledge-description';
import { RabbitMqKnowledgeDescriptionConsumer } from './rabbitmq-knowledge-description.consumer';

@Module({
  imports: [
    DatabaseModule,
    AiModule,
    ContentModule,
    MessagingModule,
    StorageModule,
  ],
  providers: [
    ProcessDocumentUseCase,
    RabbitMqProcessDocumentConsumer,
    GenerateKnowledgeDescriptionUseCase,
    RabbitMqKnowledgeDescriptionConsumer,
  ],
})
export class RabbitMqModule {}
