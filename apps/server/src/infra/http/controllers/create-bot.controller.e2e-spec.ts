import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Create bot (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
    }).compile();

    app = moduleRef.createNestApplication();
    prisma = moduleRef.get(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[POST] /organization/:orgSlug/bots', async () => {
    const auth = await createAuthenticatedTestContext(app);

    await auth.agent
      .post(`/organization/${auth.organization.slug}/bots`)
      .send({ name: 'Suporte Ágil' })
      .expect(204);

    const botOnDatabase = await prisma.bot.findUnique({
      where: {
        organizationId_slug: {
          organizationId: auth.organization.id,
          slug: 'suporte-agil',
        },
      },
    });

    expect(botOnDatabase).toBeTruthy();
  });
});
