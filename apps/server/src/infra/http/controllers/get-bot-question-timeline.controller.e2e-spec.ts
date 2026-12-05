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

describe('Get bot question timeline (E2E)', () => {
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
      'question-timeline',
    ));
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /analytics/question-timeline', async () => {
    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/${botSlug}/analytics/question-timeline`,
      )
      .query({
        from: '2026-11-10',
        to: '2026-11-10',
        timezone: 'America/Manaus',
      })
      .expect(200);

    expect(response.body.analytics.questionTimeline).toEqual([
      { date: '2026-11-10', count: 1 },
    ]);
  });

  test('groups a UTC timestamp by the local date in the requested timezone', async () => {
    await prisma.chatMessage.create({
      data: {
        id: 'analytics-question-timeline-manaus-edge-question',
        conversationId: 'analytics-question-timeline-conversation',
        role: 'USER',
        status: 'COMPLETED',
        content: 'Mensagem enviada às 22h em Manaus.',
        createdAt: new Date('2026-12-03T02:00:00.000Z'),
      },
    });

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/${botSlug}/analytics/question-timeline`,
      )
      .query({
        from: '2026-12-02',
        to: '2026-12-02',
        timezone: 'America/Manaus',
      })
      .expect(200);

    expect(response.body.analytics.questionTimeline).toEqual([
      { date: '2026-12-02', count: 1 },
    ]);
  });
});
