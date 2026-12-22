import { Module } from '@nestjs/common';
import { OnDocumentProcessingRequested } from '@/domain/application/subscribers/on-document-processing-requested';
import { MessagingModule } from '@/infra/messaging/messaging.module';
import { OnKnowledgeDescriptionUpdateRequested } from '@/domain/application/subscribers/on-knowledge-description-update-requested';
import { DatabaseModule } from '@/infra/database/database.module';

@Module({
  imports: [MessagingModule, DatabaseModule],
  providers: [
    OnDocumentProcessingRequested,
    OnKnowledgeDescriptionUpdateRequested,
  ],
})
export class EventsModule {}
