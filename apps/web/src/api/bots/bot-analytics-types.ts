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
