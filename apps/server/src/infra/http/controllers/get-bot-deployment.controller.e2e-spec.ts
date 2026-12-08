import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../test/factories/make-bot-deployment';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Get bot deployment (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let botDeploymentFactory: BotDeploymentFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, BotDeploymentFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    botDeploymentFactory = moduleRef.get(BotDeploymentFactory);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/deployment', async () => {
    const auth = await createAuthenticatedTestContext(app);

    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Support Bot',
    });

    const deployment = await botDeploymentFactory.makePrismaBotDeployment({
      botId: bot.id,
      publicKey: 'dep_support-bot',
      allowedOrigins: ['https://example.com'],
    });

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/support-bot/deployment`,
      )
      .expect(200);

    expect(response.body).toEqual({
      deployment: {
        id: deployment.id.toString(),
        publicKey: expect.stringMatching(/^dep_/),
        status: 'ACTIVE',
        allowedOrigins: ['https://example.com'],
        createdAt: expect.any(String),
        updatedAt: expect.any(String),
      },
    });
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/deployment without a publication', async () => {
    const auth = await createAuthenticatedTestContext(app);

    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Unpublished Bot',
    });

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/unpublished-bot/deployment`,
      )
      .expect(200);

    expect(response.body).toEqual({ deployment: null });
  });
});
