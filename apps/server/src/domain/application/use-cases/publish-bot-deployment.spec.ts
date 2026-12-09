import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { makeBot } from '../../../../test/factories/make-bot';
import { makeOrganizationMember } from '../../../../test/factories/make-organization-member';
import { InMemoryBotDeploymentRepository } from '../../../../test/repositories/in-memory-bot-deployment-repository';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import type { OrganizationMember } from '../../enterprise/entities/organization-member';
import { BotDeployment } from '../../enterprise/entities/bot-deployment';
import { AllowedOriginsList } from '../../enterprise/entities/value-objects/allowed-origins-list';
import { DeploymentAlreadyExistsError } from './errors/deployment-already-exists-error';
import { PublishBotDeploymentUseCase } from './publish-bot-deployment';

describe('Publish bot deployment', () => {
  let bots: InMemoryBotRepository;
  let deployments: InMemoryBotDeploymentRepository;
  let organizationMember: OrganizationMember;
  let sut: PublishBotDeploymentUseCase;

  beforeEach(async () => {
    bots = new InMemoryBotRepository();
    deployments = new InMemoryBotDeploymentRepository();
    organizationMember = makeOrganizationMember({
      orgId: new UniqueEntityId('organization-1'),
      userId: new UniqueEntityId('user-1'),
      role: 'owner',
    });

    await bots.create(makeBot({
      orgId: organizationMember.orgId,
      name: 'Support Bot',
    }, new UniqueEntityId('bot-1')));

    sut = new PublishBotDeploymentUseCase(bots, deployments);
  });

  it('publishes a bot with its allowed origins', async () => {
    const result = await sut.execute({
      orgId: organizationMember.orgId,
      botSlug: 'support-bot',
      allowedOrigins: ['https://app.example.com'],
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.deployment.botId).toEqual(new UniqueEntityId('bot-1'));
    expect(result.value.deployment.allowedOrigins.getItems()).toEqual([
      'https://app.example.com',
    ]);
    expect(result.value.deployment.publicKey).toMatch(/^dep_[A-Za-z0-9_-]+$/);
    expect(deployments.items).toHaveLength(1);
  });

  it('publishes a bot without restricting origins', async () => {
    const result = await sut.execute({
      orgId: organizationMember.orgId,
      botSlug: 'support-bot',
    });

    expect(result.isRight()).toBe(true);
    if (result.isLeft()) throw result.value;
    expect(result.value.deployment.allowedOrigins.getItems()).toEqual([]);
  });

  it('rejects an unknown bot', async () => {
    const result = await sut.execute({
      orgId: organizationMember.orgId,
      botSlug: 'missing-bot',
      allowedOrigins: ['https://app.example.com'],
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected a missing bot error');
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('rejects a bot that is already published', async () => {
    const bot = await bots.findBySlugAndOrgId('support-bot', organizationMember.orgId.toString());
    if (!bot) throw new Error('Expected the bot to exist');
    await deployments.create(BotDeployment.create({
      botId: bot.id,
      publicKey: 'public-key',
      allowedOrigins: AllowedOriginsList.create(['https://app.example.com']),
    }));

    const result = await sut.execute({
      orgId: organizationMember.orgId,
      botSlug: 'support-bot',
      allowedOrigins: ['https://app.example.com'],
    });

    expect(result.isLeft()).toBe(true);
    if (result.isRight()) throw new Error('Expected a duplicate deployment error');
    expect(result.value).toBeInstanceOf(DeploymentAlreadyExistsError);
  });
});
