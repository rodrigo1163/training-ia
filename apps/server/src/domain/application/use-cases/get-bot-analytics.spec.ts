import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotAnalytics } from '../../enterprise/value-objects/bot-analytics';
import { makeBot } from '../../../../test/factories/make-bot';
import { makeOrganizationMember } from '../../../../test/factories/make-organization-member';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import type {
  BotAnalyticsRepository,
  FindBotAnalyticsInput,
} from '../repositories/bot-analytics-repository';
import { InvalidBotAnalyticsQueryError } from './errors/invalid-bot-analytics-query-error';
import { GetBotAssistantResponseAnalyticsUseCase } from './get-bot-assistant-response-analytics';
import {
  GetBotConversationAnalyticsUseCase,
} from './get-bot-conversation-analytics';
import type { BotAnalyticsRequest } from './helpers/bot-analytics-query';
import { GetBotQuestionHeatmapUseCase } from './get-bot-question-heatmap';
import { GetBotQuestionWeekdaysUseCase } from './get-bot-question-weekdays';
import { GetBotQuestionTimelineUseCase } from './get-bot-question-timeline';

class InMemoryBotAnalyticsRepository implements BotAnalyticsRepository {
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

function request(botSlug: string): BotAnalyticsRequest {
  return {
    organizationMember: makeOrganizationMember({
      orgId: new UniqueEntityId('org-1'),
    }),
    botSlug,
    from: '2026-11-01',
    to: '2026-11-30',
    timezone: 'America/Manaus',
  };
}

describe('Bot analytics use cases', () => {
  it('counts conversations for the organization bot', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot(
      { orgId: new UniqueEntityId('org-1') },
      new UniqueEntityId('bot-1'),
    );
    await bots.create(bot);

    const result = await new GetBotConversationAnalyticsUseCase(
      bots,
      analytics,
    ).execute(request(bot.slug.value));

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.conversationCount).toBe(2);
    expect(analytics.input?.botId).toBe('bot-1');
  });

  it('counts completed assistant responses with a model', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotAssistantResponseAnalyticsUseCase(
      bots,
      analytics,
    ).execute(request(bot.slug.value));

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.assistantResponseCount).toBe(3);
  });

  it('returns a normalized question heatmap', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionHeatmapUseCase(
      bots,
      analytics,
    ).execute(request(bot.slug.value));

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.questionHeatmap).toHaveLength(168);
    expect(
      result.value.questionHeatmap.find(
        (cell) => cell.weekday === 2 && cell.hour === 8,
      )?.count,
    ).toBe(2);
  });

  it('returns question counts by weekday', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionWeekdaysUseCase(
      bots,
      analytics,
    ).execute(request(bot.slug.value));

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.questionWeekdays).toHaveLength(7);
    expect(
      result.value.questionWeekdays.find((day) => day.weekday === 2)?.count,
    ).toBe(2);
  });

  it('returns question counts by date', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionTimelineUseCase(
      bots,
      analytics,
    ).execute(request(bot.slug.value));

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.questionTimeline).toEqual([
      { date: '2026-11-10', count: 2 },
    ]);
  });

  it('rejects missing or foreign bots', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const foreignBot = makeBot({ orgId: new UniqueEntityId('org-2') });
    await bots.create(foreignBot);

    const missingResult = await new GetBotConversationAnalyticsUseCase(
      bots,
      analytics,
    ).execute(request('missing-bot'));
    const foreignResult = await new GetBotQuestionHeatmapUseCase(
      bots,
      analytics,
    ).execute(request(foreignBot.slug.value));

    expect(missingResult.isLeft()).toBe(true);
    expect(foreignResult.isLeft()).toBe(true);
    if (missingResult.isRight() || foreignResult.isRight()) {
      throw new Error('Expected missing bot errors.');
    }
    expect(missingResult.value).toBeInstanceOf(ResourceNotFoundError);
    expect(foreignResult.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it.each([
    { from: '2026-12-01', to: '2026-11-30', timezone: 'America/Manaus' },
    { from: '2026-02-30', to: '2026-03-01', timezone: 'America/Manaus' },
    { from: '2026-11-01', to: '2026-11-30', timezone: 'Mars/Olympus' },
  ])('rejects invalid period or timezone: %j', async (period) => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotConversationAnalyticsUseCase(
      bots,
      analytics,
    ).execute({ ...request(bot.slug.value), ...period });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected invalid input error.');
    expect(result.value).toBeInstanceOf(InvalidBotAnalyticsQueryError);
  });
});
