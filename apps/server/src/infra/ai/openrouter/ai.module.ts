import { Module } from '@nestjs/common';
import { EmbeddingGenerator } from '@/domain/application/ai/embedding-generator';
import { DocumentEmbeddingGenerator } from '@/domain/application/ai/document-embedding-generator';
import { ChatModelFactory } from '@/domain/application/ai/chat-model';
import { KnowledgeRetriever } from '@/domain/application/ai/knowledge-retriever';
import { EnvModule } from '@/infra/env/env.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { OpenRouterChatModelFactory } from './openrouter-chat-model';
import { OpenRouterEmbeddingGenerator } from './openrouter-embedding-generator';
import { OpenRouterDocumentEmbeddingGenerator } from './openrouter-document-embedding-generator';
import { PrismaKnowledgeRetriever } from './prisma-knowledge-retriever';
import { KnowledgeDescriptionGenerator } from '@/domain/application/ai/knowledge-description-generator';
import { OpenRouterKnowledgeDescriptionGenerator } from './openrouter-knowledge-description-generator';

@Module({
  imports: [EnvModule, DatabaseModule],
  providers: [
    OpenRouterEmbeddingGenerator,
    OpenRouterDocumentEmbeddingGenerator,
    PrismaKnowledgeRetriever,
    OpenRouterChatModelFactory,
    OpenRouterKnowledgeDescriptionGenerator,
    {
      provide: EmbeddingGenerator,
      useExisting: OpenRouterEmbeddingGenerator,
    },
    {
      provide: DocumentEmbeddingGenerator,
      useExisting: OpenRouterDocumentEmbeddingGenerator,
    },
    {
      provide: KnowledgeRetriever,
      useExisting: PrismaKnowledgeRetriever,
    },
    {
      provide: ChatModelFactory,
      useExisting: OpenRouterChatModelFactory,
    },
    {
      provide: KnowledgeDescriptionGenerator,
      useExisting: OpenRouterKnowledgeDescriptionGenerator,
    },
  ],
  exports: [
    EmbeddingGenerator,
    DocumentEmbeddingGenerator,
    KnowledgeRetriever,
    ChatModelFactory,
    KnowledgeDescriptionGenerator,
  ],
})
export class AiModule {}
