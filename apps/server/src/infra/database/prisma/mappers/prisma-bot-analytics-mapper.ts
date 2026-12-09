import type {
  BotAnalytics,
  BotAnalyticsWeekday,
} from '@/domain/enterprise/entities/value-objects/bot-analytics';

export class PrismaBotAnalyticsMapper {
  static questionHeatmap(rows: Array<{ weekday: number | bigint; hour: number | bigint; count: number | bigint }>): Pick<BotAnalytics, 'questionHeatmap'>['questionHeatmap'] {
    return rows.map((row) => ({
      weekday: toWeekday(row.weekday),
      hour: toNumber(row.hour),
      count: toNumber(row.count),
    }));
  }

  static questionWeekdays(rows: Array<{ weekday: number | bigint; count: number | bigint }>): Pick<BotAnalytics, 'questionWeekdays'>['questionWeekdays'] {
    return rows.map((row) => ({
      weekday: toWeekday(row.weekday),
      count: toNumber(row.count),
    }));
  }

  static questionTimeline(rows: Array<{ date: string; count: number | bigint }>): Pick<BotAnalytics, 'questionTimeline'>['questionTimeline'] {
    return rows.map((row) => ({
      date: row.date,
      count: toNumber(row.count),
    }));
  }
}

function toNumber(value: number | bigint) {
  return typeof value === 'bigint' ? Number(value) : value;
}

function toWeekday(value: number | bigint): BotAnalyticsWeekday {
  return toNumber(value) as BotAnalyticsWeekday;
}
