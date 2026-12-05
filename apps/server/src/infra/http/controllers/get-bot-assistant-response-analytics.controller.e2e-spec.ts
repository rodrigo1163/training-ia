import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createBotAnalyticsFixture } from '../../../../test/e2e/helpers/bot-analytics';
import {
  createAuthenticatedTestContext,
  type AuthenticatedTestContext,
} from '../../../../test/e2e/helpers/auth';

describe('Get bot assistant response analytics (E2E)', () => {
  let app: INestApplication;
  let auth: AuthenticatedTestContext;
  let prisma: PrismaService;
  let botFactory: BotFactory;
  let botSlug: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();
    app = moduleRef.createNestApplication();
    prisma = moduleRef.get(PrismaService);
    botFactory = moduleRef.get(BotFactory);
    await app.init();
    auth = await createAuthenticatedTestContext(app);
    ({ botSlug } = await createBotAnalyticsFixture(
      prisma,
      botFactory,
      auth,
      'assistant-responses',
    ));
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /analytics/assistant-responses', async () => {
    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/${botSlug}/analytics/assistant-responses`,
      )
      .query({ from: '2026-11-10', to: '2026-11-10', timezone: 'America/Manaus' })
      .expect(200);

    expect(response.body).toEqual({
      analytics: { assistantResponseCount: 1 },
    });
  });
});
