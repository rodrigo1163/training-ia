import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import {
  InMemoryBotColorPaletteRepository,
  InMemoryBotRepository,
} from '../../../../test/repositories/in-memory-bot-repository';
import { EditBotColorPaletteUseCase } from './edit-bot-color-palette';

it('updates a palette without changing the other theme', async () => {
  const bots = new InMemoryBotRepository();
  const palettes = new InMemoryBotColorPaletteRepository(bots);
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  await bots.create(bot);
  const previousDark = (await bots.findDetailsByBotSlugAndOrgId(bot.slug.value, 'org-1'))!.style.colors.dark;
  const result = await new EditBotColorPaletteUseCase(bots, palettes).execute({ botSlug: bot.slug.value, orgId: new UniqueEntityId('org-1'), theme: 'light', patch: { chatBackgroundColor: '#ffffff' } });
  expect(result.isRight()).toBe(true);
  const details = await bots.findDetailsByBotSlugAndOrgId(bot.slug.value, 'org-1');
  expect(details?.style.colors.light.chatBackgroundColor).toBe('#ffffff');
  expect(details?.style.colors.dark).toEqual(previousDark);
});
