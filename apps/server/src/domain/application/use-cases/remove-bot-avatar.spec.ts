import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { makeBot } from '../../../../test/factories/make-bot';
import { makeOrganizationMember } from '../../../../test/factories/make-organization-member';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { FakeUploader } from '../../../../test/storage/fake-uploader';
import { RemoveBotAvatarUseCase } from './remove-bot-avatar';

describe('RemoveBotAvatarUseCase', () => {
  it('clears the avatar and deletes its previous storage object', async () => {
    const bots = new InMemoryBotRepository();
    const organizationMember = makeOrganizationMember({
      orgId: new UniqueEntityId('org-1'),
    });
    const bot = makeBot({ orgId: organizationMember.orgId });
    const previousKey = 'chat-avatars/org-1/avatar.webp';
    bot.avatarUrl = 'https://storage.example/avatar.webp';
    bot.avatarStorageKey = previousKey;
    await bots.create(bot);
    const uploader = new FakeUploader();

    const result = await new RemoveBotAvatarUseCase(bots, uploader).execute({
      orgId: organizationMember.orgId,
      botSlug: bot.slug.value,
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.bot.avatarUrl).toBeNull();
    expect(result.value.bot.avatarStorageKey).toBeNull();
    expect(uploader.deletedKeys).toEqual([previousKey]);
    expect(await bots.findBySlugAndOrgId(bot.slug.value, 'org-1')).toBe(bot);
  });

  it('returns not found for a bot outside the organization', async () => {
    const bots = new InMemoryBotRepository();
    const organizationMember = makeOrganizationMember({
      orgId: new UniqueEntityId('org-1'),
    });
    const foreignBot = makeBot({ orgId: new UniqueEntityId('org-2') });
    await bots.create(foreignBot);
    const uploader = new FakeUploader();

    const result = await new RemoveBotAvatarUseCase(bots, uploader).execute({
      orgId: organizationMember.orgId,
      botSlug: foreignBot.slug.value,
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected a missing bot error.');
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
    expect(uploader.deletedKeys).toHaveLength(0);
  });

  it('does not delete an object when no stored avatar key exists', async () => {
    const bots = new InMemoryBotRepository();
    const organizationMember = makeOrganizationMember({
      orgId: new UniqueEntityId('org-1'),
    });
    const bot = makeBot({ orgId: organizationMember.orgId });
    await bots.create(bot);
    const uploader = new FakeUploader();

    const result = await new RemoveBotAvatarUseCase(bots, uploader).execute({
      orgId: organizationMember.orgId,
      botSlug: bot.slug.value,
    });

    expect(result.isRight()).toBe(true);
    expect(uploader.deletedKeys).toHaveLength(0);
  });
});
