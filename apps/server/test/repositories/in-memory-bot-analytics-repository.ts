import { BotAnalytics } from '../../src/domain/enterprise/entities/value-objects/bot-analytics';
import type {
  BotAnalyticsRepository,
  FindBotAnalyticsInput,
} from '../../src/domain/application/repositories/bot-analytics-repository';

export class InMemoryBotAnalyticsRepository implements BotAnalyticsRepository {
  input: FindBotAnalyticsInput | null = null;

  async countConversations(input: FindBotAnalyticsInput) {
    this.input = input;
    return 2;
  }

  async countAssistantResponses(input: FindBotAnalyticsInput) {
    this.input = input;
    return 3;
  }

  async findQuestionHeatmap(input: FindBotAnalyticsInput) {
    this.input = input;
    return BotAnalytics.create({
      conversationCount: 0,
      assistantResponseCount: 0,
      questionHeatmap: [{ weekday: 2, hour: 8, count: 2 }],
    }).questionHeatmap;
  }

  async findQuestionWeekdays(input: FindBotAnalyticsInput) {
    this.input = input;
    return BotAnalytics.create({
      conversationCount: 0,
      assistantResponseCount: 0,
      questionHeatmap: [],
      questionWeekdays: [{ weekday: 2, count: 2 }],
    }).questionWeekdays;
  }

  async findQuestionTimeline(input: FindBotAnalyticsInput) {
    this.input = input;
    return BotAnalytics.create({
      conversationCount: 0,
      assistantResponseCount: 0,
      questionHeatmap: [],
      questionTimeline: [{ date: '2026-11-10', count: 2 }],
    }).questionTimeline;
  }
}
