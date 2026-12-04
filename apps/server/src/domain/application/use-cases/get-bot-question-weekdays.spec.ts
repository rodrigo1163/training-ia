import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { makeBot } from '../../../../test/factories/make-bot';
import { makeOrganizationMember } from '../../../../test/factories/make-organization-member';
import { InMemoryBotAnalyticsRepository } from '../../../../test/repositories/in-memory-bot-analytics-repository';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { InvalidBotAnalyticsQueryError } from './errors/invalid-bot-analytics-query-error';
import { GetBotQuestionWeekdaysUseCase } from './get-bot-question-weekdays';

describe('GetBotQuestionWeekdaysUseCase', () => {
  it('returns question counts for all weekdays', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionWeekdaysUseCase(bots, analytics).execute({
      organizationMember: makeOrganizationMember({ orgId: new UniqueEntityId('org-1') }),
      botSlug: bot.slug.value,
      from: '2026-11-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.questionWeekdays).toHaveLength(7);
    expect(result.value.questionWeekdays.find((day) => day.weekday === 2)?.count).toBe(2);
  });

  it('rejects a bot outside the member organization', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-2') });
    await bots.create(bot);

    const result = await new GetBotQuestionWeekdaysUseCase(bots, analytics).execute({
      organizationMember: makeOrganizationMember({ orgId: new UniqueEntityId('org-1') }),
      botSlug: bot.slug.value,
      from: '2026-11-01',
      to: '2026-11-30',
      timezone: 'America/Manaus',
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected a missing bot error.');
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
    expect(analytics.input).toBeNull();
  });

  it('rejects an invalid timezone', async () => {
    const bots = new InMemoryBotRepository();
    const analytics = new InMemoryBotAnalyticsRepository();
    const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
    await bots.create(bot);

    const result = await new GetBotQuestionWeekdaysUseCase(bots, analytics).execute({
      organizationMember: makeOrganizationMember({ orgId: new UniqueEntityId('org-1') }),
      botSlug: bot.slug.value,
      from: '2026-11-01',
      to: '2026-11-30',
      timezone: 'Mars/Olympus',
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected an invalid query error.');
    expect(result.value).toBeInstanceOf(InvalidBotAnalyticsQueryError);
    expect(analytics.input).toBeNull();
  });
});
