import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { GetBotBehaviorUseCase } from './get-bot-behavior';

it('gets a bot behavior inside the organization', async () => {
  const bots = new InMemoryBotRepository();
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  await bots.create(bot);
  const result = await new GetBotBehaviorUseCase(bots).execute({ botSlug: bot.slug.value, orgId: new UniqueEntityId('org-1') });
  expect(result.isRight()).toBe(true);
  if (result.isRight()) {
    const details = await bots.findDetailsByBotSlugAndOrgId(bot.slug.value, 'org-1');
    expect(result.value.behavior).toBe(details?.behavior);
  }
});
