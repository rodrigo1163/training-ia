import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import {
  InMemoryBotColorPaletteRepository,
  InMemoryBotRepository,
  InMemoryBotStyleRepository,
} from '../../../../test/repositories/in-memory-bot-repository';
import { EditBotStyleUseCase } from './edit-bot-style';

it('updates only the bot style', async () => {
  const bots = new InMemoryBotRepository();
  const styles = new InMemoryBotStyleRepository(bots);
  const palettes = new InMemoryBotColorPaletteRepository(bots);
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  await bots.create(bot);
  const result = await new EditBotStyleUseCase(bots, styles, palettes).execute({ botSlug: bot.slug.value, orgId: new UniqueEntityId('org-1'), patch: { chatWidth: 520 } });
  expect(result.isRight()).toBe(true);
  expect((await bots.findDetailsByBotSlugAndOrgId(bot.slug.value, 'org-1'))?.style.chatWidth).toBe(520);
});
