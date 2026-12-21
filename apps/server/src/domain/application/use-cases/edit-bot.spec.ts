import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { makeBot } from '../../../../test/factories/make-bot';
import { makeOrganizationMember } from '../../../../test/factories/make-organization-member';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { BotBehavior } from '../../enterprise/entities/value-objects/bot-behavior';
import type { OrganizationMember } from '../../enterprise/entities/organization-member';
import { EditBotUseCase } from './edit-bot';

let bots: InMemoryBotRepository;
let organizationMember: OrganizationMember;
let sut: EditBotUseCase;

describe('Edit bot', () => {
  beforeEach(async () => {
    bots = new InMemoryBotRepository();
    organizationMember = makeOrganizationMember({
      orgId: new UniqueEntityId('organization-1'),
      userId: new UniqueEntityId('user-1'),
      role: 'owner',
    });
    await bots.create(
      makeBot(
        { orgId: new UniqueEntityId('organization-1'), name: 'Support Bot' },
        new UniqueEntityId('bot-1'),
      ),
    );
    bots.saveBehavior(
      'bot-1',
      BotBehavior.create({
        personality: 'FRIENDLY',
        language: 'en-US',
        systemMessage: 'Answer clearly.',
        generateStarterQuestionsAfterResponse: true,
        model: 'custom-model',
        temperature: 0.4,
        maxTokens: 512,
      }),
    );
    sut = new EditBotUseCase(bots);
  });

  it('saves the bot name and description without changing its behavior', async () => {
    const originalBot = bots.items[0];

    const result = await sut.execute({
      orgId: organizationMember.orgId,
      botSlug: 'support-bot',
      name: 'Support Bot Updated',
      description: 'Ajuda clientes.',
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.bot).toBe(originalBot);
    expect(result.value.bot.id).toEqual(originalBot?.id);
    expect(result.value.bot.slug).toEqual(originalBot?.slug);
    expect(result.value.bot.createdAt).toEqual(originalBot?.createdAt);
    expect(bots.items[0]?.name).toBe('Support Bot Updated');
    expect(bots.items[0]?.description).toBe('Ajuda clientes.');
    const details = await bots.findDetailsByBotSlugAndOrgId(
      'support-bot',
      'organization-1',
    );
    expect(details?.personality).toBe('FRIENDLY');
    expect(details?.language).toBe('en-US');
    expect(details?.systemMessage).toBe('Answer clearly.');
    expect(details?.behavior.generateStarterQuestionsAfterResponse).toBe(true);
    expect(details?.behavior.model).toBe('custom-model');
    expect(details?.behavior.temperature).toBe(0.4);
    expect(details?.behavior.maxTokens).toBe(512);
    expect(bots.items[0]?.updatedAt).toBeInstanceOf(Date);
  });

  it('rejects an unknown bot', async () => {
    const result = await sut.execute({
      orgId: organizationMember.orgId,
      botSlug: 'missing-bot',
      name: 'Missing Bot',
      description: null,
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected a missing bot error');
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
