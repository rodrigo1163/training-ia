import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { EditBotSettingsUseCase } from './edit-bot-settings';

it('updates bot usage limits', async () => {
  const bots = new InMemoryBotRepository();
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  bots.items.push(bot);
  const result = await new EditBotSettingsUseCase(bots).execute({ botSlug: bot.slug.value, orgId: new UniqueEntityId('org-1'), maxMessagesPerDay: 100 });
  expect(result.isRight()).toBe(true);
  expect(bots.items[0]?.maxMessagesPerDay).toBe(100);
});
