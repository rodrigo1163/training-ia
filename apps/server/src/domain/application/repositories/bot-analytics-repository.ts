import type { BotAnalytics } from '../../enterprise/entities/value-objects/bot-analytics';

export interface FindBotAnalyticsInput {
  botId: string;
  from: string;
  to: string;
  timezone: string;
}

export abstract class BotAnalyticsRepository {
  abstract countConversations(input: FindBotAnalyticsInput): Promise<number>;
  abstract countAssistantResponses(
    input: FindBotAnalyticsInput,
  ): Promise<number>;
  abstract findQuestionHeatmap(
    input: FindBotAnalyticsInput,
  ): Promise<BotAnalytics['questionHeatmap']>;
  abstract findQuestionWeekdays(
    input: FindBotAnalyticsInput,
  ): Promise<BotAnalytics['questionWeekdays']>;
  abstract findQuestionTimeline(
    input: FindBotAnalyticsInput,
  ): Promise<BotAnalytics['questionTimeline']>;
}
