import { Module } from '@nestjs/common';
import { AiModule } from '@/infra/ai/openrouter/ai.module';
import { ContentModule } from '@/infra/content/content.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { MessagingModule } from '@/infra/messaging/messaging.module';
import { StorageModule } from '@/infra/http/storage/storage.module';
import { GetPublicUserAvatarController } from './controllers/get-public-user-avatar.controller';
import { GetPublicOrganizationLogoController } from './controllers/get-public-organization-logo.controller';
import { UploadUserAvatarController } from './controllers/upload-user-avatar.controller';
import { UploadOrganizationLogoController } from './controllers/upload-organization-logo.controller';
import { OrganizationGuard } from './guards/organization.guard';
import { CreateBotController } from './controllers/create-bot.controller';
import { DeleteBotController } from './controllers/delete-bot.controller';
import { DeleteDataController } from './controllers/delete-data.controller';
import { DeleteManyDataController } from './controllers/delete-many-data.controller';
import { DocumentStatusEventsController } from './controllers/document-status-events.controller';
import { BillingEventsController } from './controllers/billing-events.controller';
import { EditBotController } from './controllers/edit-bot.controller';
import { EditBotChatConfigController } from './controllers/edit-bot-chat-config.controller';
import { EditBotDeploymentController } from './controllers/edit-bot-deployment.controller';
import { EditDocumentTextController } from './controllers/edit-document-text.controller';
import { FetchBotsController } from './controllers/fetch-bots.controller';
import { FetchDataController } from './controllers/fetch-data.controller';
import { GetBotController } from './controllers/get-bot.controller';
import { GetBotDeploymentController } from './controllers/get-bot-deployment.controller';
import { GetDataFileController } from './controllers/get-data-file.controller';
import { GetDocumentDetailsController } from './controllers/get-document-details.controller';
import { PublishBotDeploymentController } from './controllers/publish-bot-deployment.controller';
import { SendBotMessageController } from './controllers/send-bot-message.controller';
import { GenerateStarterQuestionController } from './controllers/generate-starter-question.controller';
import { GetPublicChatConfigController } from './controllers/get-public-chat-config.controller';
import { FetchChatConversationsController } from './controllers/fetch-chat-conversations.controller';
import { FetchChatMessagesController } from './controllers/fetch-chat-messages.controller';
import { GetBotConversationAnalyticsController } from './controllers/get-bot-conversation-analytics.controller';
import { GetBotAssistantResponseAnalyticsController } from './controllers/get-bot-assistant-response-analytics.controller';
import { GetBotQuestionHeatmapController } from './controllers/get-bot-question-heatmap.controller';
import { GetBotQuestionWeekdaysController } from './controllers/get-bot-question-weekdays.controller';
import { GetBotQuestionTimelineController } from './controllers/get-bot-question-timeline.controller';
import { UploadBotWebsiteController } from './controllers/upload-bot-website.controller';
import { UploadPdfBotController } from './controllers/upload-pdf-bot.controller';
import { UploadPdfsBotController } from './controllers/upload-pdfs-bot.controller';
import { UploadTxtBotController } from './controllers/upload-txt-bot.controller';
import { UploadTxtsBotController } from './controllers/upload-txts-bot.controller';
import { CreateBotUseCase } from '@/domain/application/use-cases/create-bot';
import { DeleteBotUseCase } from '@/domain/application/use-cases/delete-bot';
import { DeleteDataUseCase } from '@/domain/application/use-cases/delete-data';
import { DeleteManyDataUseCase } from '@/domain/application/use-cases/delete-many-data';
import { EditBotUseCase } from '@/domain/application/use-cases/edit-bot';
import { EditBotChatConfigUseCase } from '@/domain/application/use-cases/edit-bot-chat-config';
import { EditBotDeploymentUseCase } from '@/domain/application/use-cases/edit-bot-deployment';
import { EditDocumentTextUseCase } from '@/domain/application/use-cases/edit-document-text';
import { FetchBotsUseCase } from '@/domain/application/use-cases/fetch-bots';
import { FetchDataUseCase } from '@/domain/application/use-cases/fetch-data';
import { GetBotUseCase } from '@/domain/application/use-cases/get-bot';
import { GetBotDeploymentUseCase } from '@/domain/application/use-cases/get-bot-deployment';
import { GetDataFileUseCase } from '@/domain/application/use-cases/get-data-file';
import { GetDocumentDetailsUseCase } from '@/domain/application/use-cases/get-document-details';
import { PublishBotDeploymentUseCase } from '@/domain/application/use-cases/publish-bot-deployment';
import { SendBotMessageUseCase } from '@/domain/application/use-cases/send-bot-message';
import { GenerateStarterQuestionUseCase } from '@/domain/application/use-cases/generate-starter-question';
import { GetPublicChatConfigUseCase } from '@/domain/application/use-cases/get-public-chat-config';
import { FetchChatConversationsUseCase } from '@/domain/application/use-cases/fetch-chat-conversations';
import { FetchChatMessagesUseCase } from '@/domain/application/use-cases/fetch-chat-messages';
import { GetBotConversationAnalyticsUseCase } from '@/domain/application/use-cases/get-bot-conversation-analytics';
import { GetBotAssistantResponseAnalyticsUseCase } from '@/domain/application/use-cases/get-bot-assistant-response-analytics';
import { GetBotQuestionHeatmapUseCase } from '@/domain/application/use-cases/get-bot-question-heatmap';
import { GetBotQuestionWeekdaysUseCase } from '@/domain/application/use-cases/get-bot-question-weekdays';
import { GetBotQuestionTimelineUseCase } from '@/domain/application/use-cases/get-bot-question-timeline';
import { UploadBotWebsiteUseCase } from '@/domain/application/use-cases/upload-bot-website';
import { UploadBotPdfUseCase } from '@/domain/application/use-cases/upload-bot-pdf';
import { UploadBotPdfsUseCase } from '@/domain/application/use-cases/upload-bot-pdfs';
import { UploadBotTxtUseCase } from '@/domain/application/use-cases/upload-bot-txt';
import { UploadBotTxtsUseCase } from '@/domain/application/use-cases/upload-bot-txts';
import { UploadBotDocxUseCase } from '@/domain/application/use-cases/upload-bot-docx';
import { UploadBotDocxsUseCase } from '@/domain/application/use-cases/upload-bot-docxs';
import { UploadBotDocUseCase } from '@/domain/application/use-cases/upload-bot-doc';
import { UploadBotDocsUseCase } from '@/domain/application/use-cases/upload-bot-docs';
import { UploadDocxBotController } from './controllers/upload-docx-bot.controller';
import { UploadDocxsBotController } from './controllers/upload-docxs-bot.controller';
import { UploadDocBotController } from './controllers/upload-doc-bot.controller';
import { UploadDocsBotController } from './controllers/upload-docs-bot.controller';
import { UploadBotFileController } from './controllers/upload-bot-file.controller';
import { UploadBotFileUseCase } from '@/domain/application/use-cases/upload-bot-file';
import { UploadBotAvatarController } from './controllers/upload-bot-avatar.controller';
import { RemoveBotAvatarController } from './controllers/remove-bot-avatar.controller';
import { GetPublicChatAvatarController } from './controllers/get-public-chat-avatar.controller';
import { UploadBotAvatarUseCase } from '@/domain/application/use-cases/upload-bot-avatar';
import { RemoveBotAvatarUseCase } from '@/domain/application/use-cases/remove-bot-avatar';
import { UserProfileUpdater } from '@/domain/application/auth/user-profile-updater';
import { UploadUserAvatarUseCase } from '@/domain/application/use-cases/upload-user-avatar';
import { UploadOrganizationLogoUseCase } from '@/domain/application/use-cases/upload-organization-logo';
import { BetterAuthUserProfileUpdater } from '@/infra/auth/better-auth-user-profile-updater';
import { StripeModule } from '@/infra/payments/stripe/stripe.module';
import { EnvModule } from '@/infra/env/env.module';
import { EnvService } from '@/infra/env/env.service';
import { BillingPolicy } from '@/domain/application/billing/billing-policy';
import { EffectivePlanService } from '@/domain/application/billing/effective-plan-service';
import { QuotaService } from '@/domain/application/billing/quota-service';
import { CreateBillingCheckoutUseCase } from '@/domain/application/use-cases/create-billing-checkout';
import { CreateBillingPortalUseCase } from '@/domain/application/use-cases/create-billing-portal';
import { GetBillingUseCase } from '@/domain/application/use-cases/get-billing';
import { HandleStripeWebhookUseCase } from '@/domain/application/use-cases/handle-stripe-webhook';
import { GetBillingPlansUseCase } from '@/domain/application/use-cases/get-billing-plans';
import { OrganizationOwnerGuard } from './guards/organization-owner.guard';
import { EntitlementGuard } from './guards/entitlement.guard';
import { CreateBillingCheckoutController } from './controllers/create-billing-checkout.controller';
import { CreateBillingPortalController } from './controllers/create-billing-portal.controller';
import { GetBillingController } from './controllers/get-billing.controller';
import { GetBillingPlansController } from './controllers/get-billing-plans.controller';
import { StripeWebhookController } from './controllers/stripe-webhook.controller';
import { GetPublicUserAvatarUseCase } from '@/domain/application/use-cases/get-public-user-avatar';
import { GetPublicOrganizationLogoUseCase } from '@/domain/application/use-cases/get-public-organization-logo';
import { GetPublicChatAvatarUseCase } from '@/domain/application/use-cases/get-public-chat-avatar';

@Module({
  imports: [
    DatabaseModule,
    StorageModule,
    AiModule,
    ContentModule,
    MessagingModule,
    StripeModule,
    EnvModule,
  ],
  controllers: [
    UploadPdfBotController,
    UploadPdfsBotController,
    UploadTxtBotController,
    UploadTxtsBotController,
    UploadDocxBotController,
    UploadDocxsBotController,
    UploadDocBotController,
    UploadDocsBotController,
    UploadBotFileController,
    UploadBotWebsiteController,
    FetchDataController,
    DocumentStatusEventsController,
    BillingEventsController,
    GetDocumentDetailsController,
    GetDataFileController,
    EditDocumentTextController,
    DeleteDataController,
    DeleteManyDataController,
    CreateBotController,
    FetchBotsController,
    GetBotController,
    DeleteBotController,
    EditBotController,
    EditBotChatConfigController,
    GetBotDeploymentController,
    PublishBotDeploymentController,
    EditBotDeploymentController,
    SendBotMessageController,
    GenerateStarterQuestionController,
    GetPublicChatConfigController,
    FetchChatConversationsController,
    FetchChatMessagesController,
    GetBotConversationAnalyticsController,
    GetBotAssistantResponseAnalyticsController,
    GetBotQuestionHeatmapController,
    GetBotQuestionWeekdaysController,
    GetBotQuestionTimelineController,
    UploadBotAvatarController,
    RemoveBotAvatarController,
    GetPublicChatAvatarController,
    UploadUserAvatarController,
    GetPublicUserAvatarController,
    UploadOrganizationLogoController,
    GetPublicOrganizationLogoController,
    CreateBillingCheckoutController,
    CreateBillingPortalController,
    GetBillingController,
    GetBillingPlansController,
    StripeWebhookController,
  ],
  providers: [
    UploadBotPdfUseCase,
    UploadBotPdfsUseCase,
    UploadBotTxtUseCase,
    UploadBotTxtsUseCase,
    UploadBotDocxUseCase,
    UploadBotDocxsUseCase,
    UploadBotDocUseCase,
    UploadBotDocsUseCase,
    UploadBotFileUseCase,
    UploadBotAvatarUseCase,
    RemoveBotAvatarUseCase,
    UploadUserAvatarUseCase,
    UploadOrganizationLogoUseCase,
    {
      provide: UserProfileUpdater,
      useClass: BetterAuthUserProfileUpdater,
    },
    UploadBotWebsiteUseCase,
    FetchDataUseCase,
    GetDocumentDetailsUseCase,
    GetDataFileUseCase,
    EditDocumentTextUseCase,
    DeleteDataUseCase,
    DeleteManyDataUseCase,
    CreateBotUseCase,
    FetchBotsUseCase,
    GetBotUseCase,
    DeleteBotUseCase,
    EditBotUseCase,
    EditBotChatConfigUseCase,
    GetBotDeploymentUseCase,
    PublishBotDeploymentUseCase,
    EditBotDeploymentUseCase,
    SendBotMessageUseCase,
    GenerateStarterQuestionUseCase,
    GetPublicChatConfigUseCase,
    FetchChatConversationsUseCase,
    FetchChatMessagesUseCase,
    GetBotConversationAnalyticsUseCase,
    GetBotAssistantResponseAnalyticsUseCase,
    GetBotQuestionHeatmapUseCase,
    GetBotQuestionWeekdaysUseCase,
    GetBotQuestionTimelineUseCase,
    OrganizationGuard,
    OrganizationOwnerGuard,
    EntitlementGuard,
    EffectivePlanService,
    QuotaService,
    CreateBillingCheckoutUseCase,
    CreateBillingPortalUseCase,
    GetBillingUseCase,
    HandleStripeWebhookUseCase,
    GetBillingPlansUseCase,
    GetPublicUserAvatarUseCase,
    GetPublicOrganizationLogoUseCase,
    GetPublicChatAvatarUseCase,
    {
      provide: BillingPolicy,
      inject: [EnvService],
      useFactory: (env: EnvService) => ({
        pastDueGraceDays: env.get('STRIPE_PAST_DUE_GRACE_DAYS'),
      }),
    },
  ],
})
export class HttpModule {}
