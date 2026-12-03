import type { BotAnalytics } from '@/domain/enterprise/value-objects/bot-analytics';

export class BotAnalyticsPresenter {
  static conversationCountToHTTP(conversationCount: number) {
    return {
      conversationCount,
    };
  }

  static assistantResponseCountToHTTP(assistantResponseCount: number) {
    return {
      assistantResponseCount,
    };
  }

  static questionHeatmapToHTTP(analytics: Pick<BotAnalytics, 'questionHeatmap'>) {
    return {
      questionHeatmap: analytics.questionHeatmap,
    };
  }

  static questionWeekdaysToHTTP(
    analytics: Pick<BotAnalytics, 'questionWeekdays'>,
  ) {
    return {
      questionWeekdays: analytics.questionWeekdays,
    };
  }

  static questionTimelineToHTTP(
    analytics: Pick<BotAnalytics, 'questionTimeline'>,
  ) {
    return {
      questionTimeline: analytics.questionTimeline,
    };
  }
}
