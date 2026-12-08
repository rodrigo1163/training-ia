import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../test/factories/make-bot-deployment';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Edit bot deployment (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let botDeploymentFactory: BotDeploymentFactory;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, BotDeploymentFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    botDeploymentFactory = moduleRef.get(BotDeploymentFactory);
    prisma = moduleRef.get(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[PATCH] /organization/:orgSlug/bots/:botSlug/deployment', async () => {
    const auth = await createAuthenticatedTestContext(app);

    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Support Bot',
    });

    const deployment = await botDeploymentFactory.makePrismaBotDeployment({
      botId: bot.id,
      allowedOrigins: ['https://old.example.com'],
    });

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/support-bot/deployment`,
      )
      .send({
        allowedOrigins: [],
        status: 'INACTIVE',
      })
      .expect(204);

    const deploymentOnDatabase = await prisma.botDeployment.findUniqueOrThrow({
      where: { id: deployment.id.toString() },
      include: { allowedOrigins: true },
    });

    expect(deploymentOnDatabase.allowedOrigins).toEqual([]);
    expect(deploymentOnDatabase.status).toBe('INACTIVE');
  });
});
