import {
  BotAnalytics,
  InvalidBotAnalyticsError,
} from './bot-analytics';

describe('BotAnalytics', () => {
  it('creates analytics with valid values', () => {
    const analytics = BotAnalytics.create({
      conversationCount: 4,
      assistantResponseCount: 7,
      questionHeatmap: [{ weekday: 1, hour: 9, count: 3 }],
    });

    expect(analytics.conversationCount).toBe(4);
    expect(analytics.assistantResponseCount).toBe(7);
    expect(analytics.questionHeatmap).toHaveLength(168);
    expect(analytics.questionHeatmap.find((cell) => cell.weekday === 1 && cell.hour === 9)).toEqual({
      weekday: 1,
      hour: 9,
      count: 3,
    });
  });

  it('normalizes missing cells and combines duplicate cells', () => {
    const analytics = BotAnalytics.create({
      conversationCount: 0,
      assistantResponseCount: 0,
      questionHeatmap: [
        { weekday: 0, hour: 0, count: 2 },
        { weekday: 0, hour: 0, count: 5 },
      ],
    });

    expect(analytics.questionHeatmap).toHaveLength(7 * 24);
    expect(analytics.questionHeatmap[0]).toEqual({
      weekday: 0,
      hour: 0,
      count: 7,
    });
    expect(analytics.questionHeatmap.at(-1)).toEqual({
      weekday: 6,
      hour: 23,
      count: 0,
    });
  });

  it.each([
    ['conversationCount', { conversationCount: -1 }],
    ['assistantResponseCount', { assistantResponseCount: -1 }],
    ['heatmap count', { questionHeatmap: [{ weekday: 0, hour: 0, count: -1 }] }],
  ])('rejects negative %s', (_, override) => {
    expect(() =>
      BotAnalytics.create({
        conversationCount: 0,
        assistantResponseCount: 0,
        questionHeatmap: [],
        ...override,
      }),
    ).toThrow(InvalidBotAnalyticsError);
  });

  it.each([
    { weekday: -1, hour: 0, count: 1 },
    { weekday: 7, hour: 0, count: 1 },
    { weekday: 0, hour: -1, count: 1 },
    { weekday: 0, hour: 24, count: 1 },
  ])('rejects invalid heatmap coordinates', (cell) => {
    expect(() =>
      BotAnalytics.create({
        conversationCount: 0,
        assistantResponseCount: 0,
        questionHeatmap: [cell],
      }),
    ).toThrow(InvalidBotAnalyticsError);
  });
});
