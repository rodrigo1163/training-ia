import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { PrismaService } from '@/infra/database/prisma/prisma.service';

describe('Edit bot knowledge description setting (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();
    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    prisma = moduleRef.get(PrismaService);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[PATCH] /organization/:orgSlug/bots/:botSlug/settings/knowledge-description', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Knowledge Bot',
    });
    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/settings/knowledge-description`,
      )
      .send({ autoUpdateKnowledgeDescription: false })
      .expect(204);
    const updated = await prisma.bot.findUnique({
      where: { id: bot.id.toString() },
    });
    expect(updated?.autoUpdateKnowledgeDescription).toBe(false);
  });

  test('[PATCH] /organization/:orgSlug/bots/:botSlug/settings/knowledge-description rejects invalid body', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Invalid Setting Bot',
    });
    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/settings/knowledge-description`,
      )
      .send({ autoUpdateKnowledgeDescription: 'false' })
      .expect(400);
  });
});
