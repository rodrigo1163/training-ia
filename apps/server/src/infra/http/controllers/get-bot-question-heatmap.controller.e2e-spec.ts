import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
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

describe('Get bot question heatmap (E2E)', () => {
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

  test('[GET] /analytics/question-heatmap', async () => {
    const auth = await createAuthenticatedTestContext(app);
    ({ botSlug } = await createBotAnalyticsFixture(
      botFactory,
      botDeploymentFactory,
      chatConversationFactory,
      chatMessageFactory,
      auth,
      'question-heatmap',
    ));

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/${botSlug}/analytics/question-heatmap`,
      )
      .query({
        from: '2026-11-10',
        to: '2026-11-10',
        timezone: 'America/Manaus',
      })
      .expect(200);

    expect(response.body.analytics.questionHeatmap).toHaveLength(168);
    expect(response.body.analytics.questionHeatmap).toContainEqual({
      weekday: 2,
      hour: 8,
      count: 1,
    });
  });
});
