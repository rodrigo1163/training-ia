import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { GetBotColorPaletteUseCase } from './get-bot-color-palette';

it('gets a bot color palette by theme', async () => {
  const bots = new InMemoryBotRepository();
  const bot = makeBot({ orgId: new UniqueEntityId('org-1') });
  await bots.create(bot);
  const result = await new GetBotColorPaletteUseCase(bots).execute({ botSlug: bot.slug.value, orgId: new UniqueEntityId('org-1'), theme: 'dark' });
  expect(result.isRight()).toBe(true);
  if (result.isRight()) expect(result.value.palette.toContract()).toEqual((await bots.findDetailsByBotSlugAndOrgId(bot.slug.value, 'org-1'))?.style.colors.dark);
});
