import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { makeBot } from '../../../../test/factories/make-bot';
import { makeOrganizationMember } from '../../../../test/factories/make-organization-member';
import { InMemoryBotAnalyticsRepository } from '../../../../test/repositories/in-memory-bot-analytics-repository';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { InvalidBotAnalyticsQueryError } from './errors/invalid-bot-analytics-query-error';
import { GetBotQuestionHeatmapUseCase } from './get-bot-question-heatmap';

describe('GetBotQuestionHeatmapUseCase', () => {
  it('returns the heatmap for the requested bot and period', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionHeatmapUseCase(bots, analytics).execute({
      organizationMember: makeOrganizationMember({ orgId: new UniqueEntityId('org-1') }),
      botSlug: bot.slug.value,
      from: '2026-11-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.questionHeatmap).toHaveLength(168);
    expect(result.value.questionHeatmap.find((cell) => cell.weekday === 2 && cell.hour === 8)?.count).toBe(2);
  });

  it('rejects a missing bot', async () => {
    const result = await new GetBotQuestionHeatmapUseCase(
      new InMemoryBotRepository(),
      new InMemoryBotAnalyticsRepository(),
    ).execute({
      organizationMember: makeOrganizationMember({ orgId: new UniqueEntityId('org-1') }),
      botSlug: 'missing-bot',
      from: '2026-11-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected a missing bot error.');
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('rejects an invalid calendar date', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionHeatmapUseCase(bots, analytics).execute({
      organizationMember: makeOrganizationMember({ orgId: new UniqueEntityId('org-1') }),
      botSlug: bot.slug.value,
      from: '2026-02-30',
      to: '2026-03-01',
      timezone: 'America/Manaus',
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected an invalid query error.');
    expect(result.value).toBeInstanceOf(InvalidBotAnalyticsQueryError);
    expect(analytics.input).toBeNull();
  });
});
