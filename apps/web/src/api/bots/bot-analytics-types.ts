export type BotAnalyticsParams = {
  from: string;
  to: string;
  timezone: string;
};

export type BotAnalyticsHeatmapCell = {
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  hour: number;
  count: number;
};

export type BotAnalyticsWeekdayCount = {
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  count: number;
};

export type BotAnalyticsTimelinePoint = {
  date: string;
  count: number;
};
