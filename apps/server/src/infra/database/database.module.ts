import { Module } from '@nestjs/common';
import { EnvModule } from '@/infra/env/env.module';
import { BotDeploymentRepository } from '@/domain/application/repositories/bot-deployment-repository';
import { BotBehaviorRepository } from '@/domain/application/repositories/bot-behavior-repository';
import { BotColorPaletteRepository } from '@/domain/application/repositories/bot-color-palette-repository';
import { BotRepository } from '@/domain/application/repositories/bot-repository';
import { BotStyleRepository } from '@/domain/application/repositories/bot-style-repository';
import { ChatRepository } from '@/domain/application/repositories/chat-repository';
import { BotAnalyticsRepository } from '@/domain/application/repositories/bot-analytics-repository';
import { GeneratedStarterQuestionRepository } from '@/domain/application/repositories/generated-starter-question-repository';
import { GeneratedStarterQuestionUsageRepository } from '@/domain/application/repositories/generated-starter-question-usage-repository';
import { DocumentRepository } from '@/domain/application/repositories/document-repository';
import { OrganizationMemberRepository } from '@/domain/application/repositories/organization-member-repository';
import { OrganizationRepository } from '@/domain/application/repositories/organization-repository';
import { UserRepository } from '@/domain/application/repositories/user-repository';
import { DocumentProcessingRepository } from '@/domain/application/repositories/document-processing-repository';
import { KnowledgeRepository } from '@/domain/application/repositories/knowledge-repository';
import { KnowledgeDescriptionRepository } from '@/domain/application/repositories/knowledge-description-repository';
import { PrismaService } from './prisma/prisma.service';
import { PrismaBotDeploymentRepository } from './prisma/repositories/prisma-bot-deployment-repository';
import { PrismaBotBehaviorRepository } from './prisma/repositories/prisma-bot-behavior-repository';
import { PrismaBotColorPaletteRepository } from './prisma/repositories/prisma-bot-color-palette-repository';
import { PrismaBotRepository } from './prisma/repositories/prisma-bot-repository';
import { PrismaBotStyleRepository } from './prisma/repositories/prisma-bot-style-repository';
import { PrismaChatRepository } from './prisma/repositories/prisma-chat-repository';
import { PrismaBotAnalyticsRepository } from './prisma/repositories/prisma-bot-analytics-repository';
import { PrismaGeneratedStarterQuestionRepository } from './prisma/repositories/prisma-generated-starter-question-repository';
import { PrismaGeneratedStarterQuestionUsageRepository } from './prisma/repositories/prisma-generated-starter-question-usage-repository';
import { PrismaDocumentRepository } from './prisma/repositories/prisma-document-repository';
import { PrismaOrganizationMemberRepository } from './prisma/repositories/prisma-organization-member-repository';
import { PrismaOrganizationRepository } from './prisma/repositories/prisma-organization-repository';
import { PrismaUserRepository } from './prisma/repositories/prisma-user-repository';
import { PrismaDocumentProcessingRepository } from './prisma/repositories/prisma-document-processing-repository';
import { PrismaKnowledgeRepository } from './prisma/repositories/prisma-knowledge-repository';
import { PrismaKnowledgeDescriptionRepository } from './prisma/repositories/prisma-knowledge-description-repository';

@Module({
  imports: [EnvModule],
  providers: [
    PrismaService,
    PrismaBotBehaviorRepository,
    PrismaBotColorPaletteRepository,
    PrismaBotDeploymentRepository,
    PrismaBotRepository,
    PrismaBotStyleRepository,
    PrismaChatRepository,
    PrismaBotAnalyticsRepository,
    PrismaGeneratedStarterQuestionRepository,
    PrismaGeneratedStarterQuestionUsageRepository,
    PrismaDocumentRepository,
    PrismaOrganizationMemberRepository,
    PrismaOrganizationRepository,
    PrismaUserRepository,
    PrismaDocumentProcessingRepository,
    PrismaKnowledgeRepository,
    PrismaKnowledgeDescriptionRepository,
    {
      provide: BotDeploymentRepository,
      useExisting: PrismaBotDeploymentRepository,
    },
    {
      provide: BotBehaviorRepository,
      useExisting: PrismaBotBehaviorRepository,
    },
    {
      provide: BotColorPaletteRepository,
      useExisting: PrismaBotColorPaletteRepository,
    },
    {
      provide: BotRepository,
      useExisting: PrismaBotRepository,
    },
    {
      provide: BotStyleRepository,
      useExisting: PrismaBotStyleRepository,
    },
    {
      provide: ChatRepository,
      useExisting: PrismaChatRepository,
    },
    {
      provide: BotAnalyticsRepository,
      useExisting: PrismaBotAnalyticsRepository,
    },
    {
      provide: GeneratedStarterQuestionRepository,
      useExisting: PrismaGeneratedStarterQuestionRepository,
    },
    {
      provide: GeneratedStarterQuestionUsageRepository,
      useExisting: PrismaGeneratedStarterQuestionUsageRepository,
    },
    {
      provide: DocumentRepository,
      useExisting: PrismaDocumentRepository,
    },
    {
      provide: OrganizationMemberRepository,
      useExisting: PrismaOrganizationMemberRepository,
    },
    {
      provide: OrganizationRepository,
      useExisting: PrismaOrganizationRepository,
    },
    {
      provide: UserRepository,
      useExisting: PrismaUserRepository,
    },
    {
      provide: DocumentProcessingRepository,
      useExisting: PrismaDocumentProcessingRepository,
    },
    {
      provide: KnowledgeRepository,
      useExisting: PrismaKnowledgeRepository,
    },
    {
      provide: KnowledgeDescriptionRepository,
      useExisting: PrismaKnowledgeDescriptionRepository,
    },
  ],
  exports: [
    PrismaService,
    BotBehaviorRepository,
    BotColorPaletteRepository,
    BotDeploymentRepository,
    BotRepository,
    BotStyleRepository,
    ChatRepository,
    BotAnalyticsRepository,
    GeneratedStarterQuestionRepository,
    GeneratedStarterQuestionUsageRepository,
    DocumentRepository,
    OrganizationMemberRepository,
    OrganizationRepository,
    UserRepository,
    DocumentProcessingRepository,
    KnowledgeRepository,
    KnowledgeDescriptionRepository,
  ],
})
export class DatabaseModule {}
