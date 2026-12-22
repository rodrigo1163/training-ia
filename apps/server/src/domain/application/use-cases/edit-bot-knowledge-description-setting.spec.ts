import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { EditBotKnowledgeDescriptionSettingUseCase } from './edit-bot-knowledge-description-setting';

describe('Edit bot knowledge description setting', () => {
  it('updates only the requested bot flag', async () => {
    const bots = new InMemoryBotRepository();
    const bot = makeBot({
      orgId: new UniqueEntityId('org-1'),
      name: 'Knowledge Bot',
    });
    await bots.create(bot);
    const sut = new EditBotKnowledgeDescriptionSettingUseCase(bots);
    const result = await sut.execute({
      orgId: bot.orgId,
      botSlug: bot.slug.value,
      autoUpdateKnowledgeDescription: false,
    });
    expect(result.isRight()).toBe(true);
    expect(bot.autoUpdateKnowledgeDescription).toBe(false);
    expect(bot.description).toBeNull();
  });

  it('does not update a bot outside the organization', async () => {
    const bots = new InMemoryBotRepository();
    const bot = makeBot({
      orgId: new UniqueEntityId('org-1'),
      name: 'Knowledge Bot',
    });
    await bots.create(bot);
    const sut = new EditBotKnowledgeDescriptionSettingUseCase(bots);
    const result = await sut.execute({
      orgId: new UniqueEntityId('org-2'),
      botSlug: bot.slug.value,
      autoUpdateKnowledgeDescription: false,
    });
    expect(result.isLeft()).toBe(true);
    expect(bot.autoUpdateKnowledgeDescription).toBe(true);
  });
});
