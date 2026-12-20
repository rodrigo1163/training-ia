import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Edit bot color palette (E2E)', () => {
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

  test('[PATCH] /organization/:orgSlug/bots/:botSlug/style/palettes/:theme', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Palette Bot',
    });

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/style/palettes/dark`,
      )
      .send({ chatBackgroundColor: '#ffffff' })
      .expect(204);

    const palette = await prisma.botColorPalette.findUnique({
      where: {
        botId_theme: {
          botId: bot.id.toString(),
          theme: 'DARK',
        },
      },
    });

    expect(palette).toMatchObject({ chatBackgroundColor: '#ffffff' });
  });
});
