import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotAnalyticsRepository } from '../../../../test/repositories/in-memory-bot-analytics-repository';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { GetBotQuestionTimelineUseCase } from './get-bot-question-timeline';

describe('GetBotQuestionTimelineUseCase', () => {
  it('returns daily question counts', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionTimelineUseCase(bots, analytics).execute({
      orgId: new UniqueEntityId('org-1'),
      botSlug: bot.slug.value,
      from: '2026-11-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.questionTimeline).toEqual([{ date: '2026-11-10', count: 2 }]);
  });

  it('rejects a missing bot', async () => {
    const result = await new GetBotQuestionTimelineUseCase(
      new InMemoryBotRepository(),
      new InMemoryBotAnalyticsRepository(),
    ).execute({
      orgId: new UniqueEntityId('org-1'),
      botSlug: 'missing-bot',
      from: '2026-11-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected a missing bot error.');
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('passes a reversed date range to the repository', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionTimelineUseCase(bots, analytics).execute({
      orgId: new UniqueEntityId('org-1'),
      botSlug: bot.slug.value,
      from: '2026-12-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });

    expect(result.isRight()).toBe(true);
    expect(analytics.input).toEqual({
      botId: bot.id.toString(),
      from: '2026-12-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });
  });
});
