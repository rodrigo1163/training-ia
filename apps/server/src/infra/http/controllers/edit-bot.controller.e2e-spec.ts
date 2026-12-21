import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { PrismaService } from '@/infra/database/prisma/prisma.service';

describe('Edit bot (E2E)', () => {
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

  test('[PATCH] /organization/:orgSlug/bots/:botSlug', async () => {
    const auth = await createAuthenticatedTestContext(app);
    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Edit Bot',
      behavior: {
        personality: 'PROFESSIONAL',
        language: 'en-US',
        systemMessage: 'Answer clearly and directly.',
      },
    });

    await auth.agent
      .patch(`/organization/${auth.organization.slug}/bots/edit-bot`)
      .send({
        name: 'Updated Bot',
        description: 'Updated bot description',
      })
      .expect(204);

    const botOnDatabase = await prisma.bot.findUnique({
      where: {
        organizationId_slug: {
          organizationId: auth.organization.id,
          slug: 'edit-bot',
        },
      },
      include: { behavior: true },
    });

    expect(botOnDatabase).toMatchObject({
      name: 'Updated Bot',
      description: 'Updated bot description',
      behavior: {
        personality: 'PROFESSIONAL',
        language: 'en-US',
        systemMessage: 'Answer clearly and directly.',
      },
    });
  });
});
