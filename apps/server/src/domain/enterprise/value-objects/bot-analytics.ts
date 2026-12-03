import { ValueObject } from '@/core/entities/value-object';

export type BotAnalyticsWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface BotAnalyticsHeatmapCell {
  weekday: BotAnalyticsWeekday;
  hour: number;
  count: number;
}

export interface BotAnalyticsWeekdayCount {
  weekday: BotAnalyticsWeekday;
  count: number;
}

export interface BotAnalyticsTimelinePoint {
  date: string;
  count: number;
}

export interface BotAnalyticsProps {
  conversationCount: number;
  assistantResponseCount: number;
  questionHeatmap: Array<{
    weekday: number;
    hour: number;
    count: number;
  }>;
  questionWeekdays?: Array<{
    weekday: number;
    count: number;
  }>;
  questionTimeline?: Array<{
    date: string;
    count: number;
  }>;
}

export class InvalidBotAnalyticsError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidBotAnalyticsError';
  }
}

export class BotAnalytics extends ValueObject<BotAnalyticsProps> {
  get conversationCount() {
    return this.props.conversationCount;
  }

  get assistantResponseCount() {
    return this.props.assistantResponseCount;
  }

  get questionHeatmap(): BotAnalyticsHeatmapCell[] {
    return this.props.questionHeatmap as BotAnalyticsHeatmapCell[];
  }

  get questionWeekdays(): BotAnalyticsWeekdayCount[] {
    return this.props.questionWeekdays as BotAnalyticsWeekdayCount[];
  }

  get questionTimeline(): BotAnalyticsTimelinePoint[] {
    return this.props.questionTimeline as BotAnalyticsTimelinePoint[];
  }

  static create(props: BotAnalyticsProps) {
    assertCount(props.conversationCount, 'conversationCount');
    assertCount(props.assistantResponseCount, 'assistantResponseCount');

    const normalizedCounts = new Map<string, number>();

    for (const cell of props.questionHeatmap) {
      assertWeekday(cell.weekday);
      assertHour(cell.hour);
      assertCount(cell.count, 'questionHeatmap.count');

      const key = `${cell.weekday}:${cell.hour}`;
      normalizedCounts.set(
        key,
        (normalizedCounts.get(key) ?? 0) + cell.count,
      );
    }

    const questionHeatmap: BotAnalyticsHeatmapCell[] = [];
    for (let weekday = 0; weekday <= 6; weekday += 1) {
      for (let hour = 0; hour <= 23; hour += 1) {
        questionHeatmap.push({
          weekday: weekday as BotAnalyticsWeekday,
          hour,
          count: normalizedCounts.get(`${weekday}:${hour}`) ?? 0,
        });
      }
    }

    const normalizedWeekdayCounts = new Map<number, number>();
    if (props.questionWeekdays) {
      for (const weekdayCount of props.questionWeekdays) {
        assertWeekday(weekdayCount.weekday);
        assertCount(weekdayCount.count, 'questionWeekdays.count');

        normalizedWeekdayCounts.set(
          weekdayCount.weekday,
          (normalizedWeekdayCounts.get(weekdayCount.weekday) ?? 0) +
            weekdayCount.count,
        );
      }
    } else {
      for (const cell of questionHeatmap) {
        normalizedWeekdayCounts.set(
          cell.weekday,
          (normalizedWeekdayCounts.get(cell.weekday) ?? 0) + cell.count,
        );
      }
    }

    const questionWeekdays: BotAnalyticsWeekdayCount[] = [];
    for (let weekday = 0; weekday <= 6; weekday += 1) {
      questionWeekdays.push({
        weekday: weekday as BotAnalyticsWeekday,
        count: normalizedWeekdayCounts.get(weekday) ?? 0,
      });
    }

    const normalizedTimeline = new Map<string, number>();
    for (const timelinePoint of props.questionTimeline ?? []) {
      assertDate(timelinePoint.date);
      assertCount(timelinePoint.count, 'questionTimeline.count');
      normalizedTimeline.set(
        timelinePoint.date,
        (normalizedTimeline.get(timelinePoint.date) ?? 0) +
          timelinePoint.count,
      );
    }

    const questionTimeline: BotAnalyticsTimelinePoint[] = [...normalizedTimeline]
      .sort(([firstDate], [secondDate]) => firstDate.localeCompare(secondDate))
      .map(([date, count]) => ({ date, count }));

    return new BotAnalytics({
      conversationCount: props.conversationCount,
      assistantResponseCount: props.assistantResponseCount,
      questionHeatmap,
      questionWeekdays,
      questionTimeline,
    });
  }
}

function assertCount(value: number, field: string) {
  if (!Number.isInteger(value) || value < 0) {
    throw new InvalidBotAnalyticsError(
      `${field} must be a non-negative integer.`,
    );
  }
}

function assertWeekday(value: number): asserts value is BotAnalyticsWeekday {
  if (!Number.isInteger(value) || value < 0 || value > 6) {
    throw new InvalidBotAnalyticsError(
      'The weekday must be between 0 and 6.',
    );
  }
}

function assertHour(value: number) {
  if (!Number.isInteger(value) || value < 0 || value > 23) {
    throw new InvalidBotAnalyticsError('The hour must be between 0 and 23.');
  }
}

function assertDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new InvalidBotAnalyticsError(
      'The timeline date must use the YYYY-MM-DD format.',
    );
  }
}
