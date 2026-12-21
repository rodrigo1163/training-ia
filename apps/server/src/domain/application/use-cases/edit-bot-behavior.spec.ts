import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import {
  InMemoryBotBehaviorRepository,
  InMemoryBotRepository,
} from '../../../../test/repositories/in-memory-bot-repository';
import { EditBotBehaviorUseCase } from './edit-bot-behavior';

it('updates the bot behavior', async () => {
  const bots = new InMemoryBotRepository();
  const behaviors = new InMemoryBotBehaviorRepository(bots);
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  await bots.create(bot);
  const result = await new EditBotBehaviorUseCase(bots, behaviors).execute({ botSlug: bot.slug.value, orgId: new UniqueEntityId('org-1'), patch: { language: 'en-US' } });
  expect(result.isRight()).toBe(true);
  const details = await bots.findDetailsByBotSlugAndOrgId(bot.slug.value, 'org-1');
  expect(details?.language).toBe('en-US');
});
