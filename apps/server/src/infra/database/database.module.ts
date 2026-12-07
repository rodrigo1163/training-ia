import { Module } from '@nestjs/common'
import { EnvModule } from '@/infra/env/env.module'
import { BotDeploymentRepository } from '@/domain/application/repositories/bot-deployment-repository'
import { BotRepository } from '@/domain/application/repositories/bot-repository'
import { ChatRepository } from '@/domain/application/repositories/chat-repository'
import { BotAnalyticsRepository } from '@/domain/application/repositories/bot-analytics-repository'
import { GeneratedStarterQuestionRepository } from '@/domain/application/repositories/generated-starter-question-repository'
import { GeneratedStarterQuestionUsageRepository } from '@/domain/application/repositories/generated-starter-question-usage-repository'
import { DocumentRepository } from '@/domain/application/repositories/document-repository'
import { OrganizationMemberRepository } from '@/domain/application/repositories/organization-member-repository'
import { OrganizationRepository } from '@/domain/application/repositories/organization-repository'
import { UserRepository } from '@/domain/application/repositories/user-repository'
import { DocumentProcessingRepository } from '@/domain/application/repositories/document-processing-repository'
import { KnowledgeRepository } from '@/domain/application/repositories/knowledge-repository'
import { PrismaService } from './prisma/prisma.service'
import { PrismaBotDeploymentRepository } from './prisma/repositories/prisma-bot-deployment-repository'
import { PrismaBotRepository } from './prisma/repositories/prisma-bot-repository'
import { PrismaChatRepository } from './prisma/repositories/prisma-chat-repository'
import { PrismaBotAnalyticsRepository } from './prisma/repositories/prisma-bot-analytics-repository'
import { PrismaGeneratedStarterQuestionRepository } from './prisma/repositories/prisma-generated-starter-question-repository'
import { PrismaGeneratedStarterQuestionUsageRepository } from './prisma/repositories/prisma-generated-starter-question-usage-repository'
import { PrismaDocumentRepository } from './prisma/repositories/prisma-document-repository'
import { PrismaOrganizationMemberRepository } from './prisma/repositories/prisma-organization-member-repository'
import { PrismaOrganizationRepository } from './prisma/repositories/prisma-organization-repository'
import { PrismaUserRepository } from './prisma/repositories/prisma-user-repository'
import { PrismaDocumentProcessingRepository } from './prisma/repositories/prisma-document-processing-repository'
import { PrismaKnowledgeRepository } from './prisma/repositories/prisma-knowledge-repository'
import { OrganizationBillingRepository } from '@/domain/application/billing/billing-repository'
import { QuotaRepository } from '@/domain/application/billing/quota-repository'
import { BillingWebhookRepository } from '@/domain/application/billing/webhook-repository'
import { PrismaOrganizationBillingRepository } from './prisma/repositories/prisma-organization-billing-repository'
import { PrismaQuotaRepository } from './prisma/repositories/prisma-quota-repository'
import { PrismaBillingWebhookRepository } from './prisma/repositories/prisma-billing-webhook-repository'

@Module({
  imports: [EnvModule],
  providers: [
    PrismaService,
    PrismaBotDeploymentRepository,
    PrismaBotRepository,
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
    PrismaOrganizationBillingRepository,
    PrismaQuotaRepository,
    PrismaBillingWebhookRepository,
    {
      provide: BotDeploymentRepository,
      useExisting: PrismaBotDeploymentRepository,
    },
    {
      provide: BotRepository,
      useExisting: PrismaBotRepository,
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
      provide: OrganizationBillingRepository,
      useExisting: PrismaOrganizationBillingRepository,
    },
    {
      provide: QuotaRepository,
      useExisting: PrismaQuotaRepository,
    },
    {
      provide: BillingWebhookRepository,
      useExisting: PrismaBillingWebhookRepository,
    },
  ],
  exports: [
    PrismaService,
    BotDeploymentRepository,
    BotRepository,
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
    OrganizationBillingRepository,
    QuotaRepository,
    BillingWebhookRepository,
  ],
})
export class DatabaseModule { }
