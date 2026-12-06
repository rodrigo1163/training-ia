import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Edit bot chat config (E2E)', () => {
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

  test('[PATCH] /organization/:orgSlug/bots/:botSlug/chat-config', async () => {
    const auth = await createAuthenticatedTestContext(app);

    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Chat Config Bot',
    });

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/chat-config-bot/chat-config`,
      )
      .send({
        inputPlaceholder: 'Digite sua dúvida',
        showMessageTimestamps: true,
      })
      .expect(204);

    const bot = await prisma.bot.findUniqueOrThrow({
      where: {
        organizationId_slug: {
          organizationId: auth.organization.id,
          slug: 'chat-config-bot',
        },
      },
    });

    expect(bot.inputPlaceholder).toBe('Digite sua dúvida');
    expect(bot.showMessageTimestamps).toBe(true);
  });
});
