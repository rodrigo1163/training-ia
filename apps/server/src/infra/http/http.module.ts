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
import { EditBotController } from './controllers/edit-bot.controller';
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
import { CreateBotUseCase } from '@/domain/application/use-cases/create-bot';
import { DeleteBotUseCase } from '@/domain/application/use-cases/delete-bot';
import { DeleteDataUseCase } from '@/domain/application/use-cases/delete-data';
import { DeleteManyDataUseCase } from '@/domain/application/use-cases/delete-many-data';
import { EditBotUseCase } from '@/domain/application/use-cases/edit-bot';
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
import { UploadBotFileController } from './controllers/upload-bot-file.controller';
import { UploadBotFileUseCase } from '@/domain/application/use-cases/upload-bot-file';
import { UploadBotAvatarController } from './controllers/upload-bot-avatar.controller';
import { RemoveBotAvatarController } from './controllers/remove-bot-avatar.controller';
import { GetPublicChatAvatarController } from './controllers/get-public-chat-avatar.controller';
import { GetBotStyleController } from './controllers/get-bot-style.controller';
import { EditBotStyleController } from './controllers/edit-bot-style.controller';
import { GetBotBehaviorController } from './controllers/get-bot-behavior.controller';
import { EditBotBehaviorController } from './controllers/edit-bot-behavior.controller';
import { GetBotColorPaletteController } from './controllers/get-bot-color-palette.controller';
import { EditBotColorPaletteController } from './controllers/edit-bot-color-palette.controller';
import { EditBotMaxMessagesPerDayController } from './controllers/edit-bot-max-messages-per-day.controller';
import { EditBotMaxUserMessagesPerConversationController } from './controllers/edit-bot-max-user-messages-per-conversation.controller';
import { UploadBotAvatarUseCase } from '@/domain/application/use-cases/upload-bot-avatar';
import { RemoveBotAvatarUseCase } from '@/domain/application/use-cases/remove-bot-avatar';
import { UploadUserAvatarUseCase } from '@/domain/application/use-cases/upload-user-avatar';
import { UploadOrganizationLogoUseCase } from '@/domain/application/use-cases/upload-organization-logo';
import { EnvModule } from '@/infra/env/env.module';
import { GetPublicUserAvatarUseCase } from '@/domain/application/use-cases/get-public-user-avatar';
import { GetPublicOrganizationLogoUseCase } from '@/domain/application/use-cases/get-public-organization-logo';
import { GetPublicChatAvatarUseCase } from '@/domain/application/use-cases/get-public-chat-avatar';
import { GetBotStyleUseCase } from '@/domain/application/use-cases/get-bot-style';
import { EditBotStyleUseCase } from '@/domain/application/use-cases/edit-bot-style';
import { GetBotBehaviorUseCase } from '@/domain/application/use-cases/get-bot-behavior';
import { EditBotBehaviorUseCase } from '@/domain/application/use-cases/edit-bot-behavior';
import { GetBotColorPaletteUseCase } from '@/domain/application/use-cases/get-bot-color-palette';
import { EditBotColorPaletteUseCase } from '@/domain/application/use-cases/edit-bot-color-palette';
import { EditBotMaxMessagesPerDayUseCase } from '@/domain/application/use-cases/edit-bot-max-messages-per-day';
import { EditBotMaxUserMessagesPerConversationUseCase } from '@/domain/application/use-cases/edit-bot-max-user-messages-per-conversation';
import { EditBotKnowledgeDescriptionSettingController } from './controllers/edit-bot-knowledge-description-setting.controller';
import { EditBotKnowledgeDescriptionSettingUseCase } from '@/domain/application/use-cases/edit-bot-knowledge-description-setting';
import { KnowledgeDescriptionStatusEventsController } from './controllers/knowledge-description-status-events.controller';

@Module({
  imports: [
    DatabaseModule,
    StorageModule,
    AiModule,
    ContentModule,
    MessagingModule,
    EnvModule,
  ],
  controllers: [
    UploadBotFileController,
    UploadBotWebsiteController,
    FetchDataController,
    DocumentStatusEventsController,
    KnowledgeDescriptionStatusEventsController,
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
    GetBotStyleController,
    EditBotStyleController,
    GetBotBehaviorController,
    EditBotBehaviorController,
    GetBotColorPaletteController,
    EditBotColorPaletteController,
    EditBotMaxMessagesPerDayController,
    EditBotMaxUserMessagesPerConversationController,
    EditBotKnowledgeDescriptionSettingController,
  ],
  providers: [
    UploadBotFileUseCase,
    UploadBotAvatarUseCase,
    RemoveBotAvatarUseCase,
    UploadUserAvatarUseCase,
    UploadOrganizationLogoUseCase,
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
    GetPublicUserAvatarUseCase,
    GetPublicOrganizationLogoUseCase,
    GetPublicChatAvatarUseCase,
    GetBotStyleUseCase,
    EditBotStyleUseCase,
    GetBotBehaviorUseCase,
    EditBotBehaviorUseCase,
    GetBotColorPaletteUseCase,
    EditBotColorPaletteUseCase,
    EditBotMaxMessagesPerDayUseCase,
    EditBotMaxUserMessagesPerConversationUseCase,
    EditBotKnowledgeDescriptionSettingUseCase,
  ],
})
export class HttpModule {}
