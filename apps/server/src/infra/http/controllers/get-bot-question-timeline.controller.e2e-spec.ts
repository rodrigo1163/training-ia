import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../test/factories/make-bot-deployment';
import {
  ChatConversationFactory,
  ChatMessageFactory,
} from '../../../../test/factories/make-chat';
import { createBotAnalyticsFixture } from '../../../../test/e2e/helpers/bot-analytics';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Get bot question timeline (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let botDeploymentFactory: BotDeploymentFactory;
  let chatConversationFactory: ChatConversationFactory;
  let chatMessageFactory: ChatMessageFactory;
  let botSlug: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [
        BotFactory,
        BotDeploymentFactory,
        ChatConversationFactory,
        ChatMessageFactory,
      ],
    }).compile();
    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    botDeploymentFactory = moduleRef.get(BotDeploymentFactory);
    chatConversationFactory = moduleRef.get(ChatConversationFactory);
    chatMessageFactory = moduleRef.get(ChatMessageFactory);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /analytics/question-timeline', async () => {
    const auth = await createAuthenticatedTestContext(app);
    ({ botSlug } = await createBotAnalyticsFixture(
      botFactory,
      botDeploymentFactory,
      chatConversationFactory,
      chatMessageFactory,
      auth,
      `question-timeline-${randomUUID()}`,
    ));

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

  test('[GET] /analytics/question-timeline groups a UTC timestamp by the local date in the requested timezone', async () => {
    const auth = await createAuthenticatedTestContext(app);
    let conversationId: string;
    ({ botSlug, conversationId } = await createBotAnalyticsFixture(
      botFactory,
      botDeploymentFactory,
      chatConversationFactory,
      chatMessageFactory,
      auth,
      `question-timeline-edge-${randomUUID()}`,
    ));

    await chatMessageFactory.makePrismaChatMessage({
      conversationId: new UniqueEntityId(conversationId),
      role: 'USER',
      status: 'COMPLETED',
      content: 'Mensagem enviada às 22h em Manaus.',
      createdAt: new Date('2026-12-03T02:00:00.000Z'),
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
