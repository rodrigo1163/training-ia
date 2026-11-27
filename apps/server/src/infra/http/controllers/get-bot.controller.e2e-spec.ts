import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  createAuthenticatedTestContext,
  type AuthenticatedTestContext,
} from '../../../../test/e2e/helpers/auth';

describe('Get bot (E2E)', () => {
  let app: INestApplication;
  let auth: AuthenticatedTestContext;
  let botFactory: BotFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);

    await app.init();

    auth = await createAuthenticatedTestContext(app);

    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Support Bot',
      createdAt: new Date('2026-10-11T12:00:00.000Z'),
    });
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug', async () => {
    const response = await auth.agent
      .get(`/organization/${auth.organization.slug}/bots/support-bot`)
      .expect(200);

    expect(response.body).toEqual({
      bot: {
        id: expect.any(String),
        name: 'Support Bot',
        description: null,
        personality: 'NEUTRAL',
        language: 'pt-BR',
        systemMessage: null,
        chatConfig: {
          inputPlaceholder: null,
          submitButtonText: null,
          showMessageTimestamps: false,
          starterQuestions: [],
          generateStarterQuestionsAfterResponse: false,
          initialMessage: null,
          assistantName: null,
          headerStatusText: null,
          model: null,
          temperature: null,
          maxTokens: null,
          maxMessagesPerDay: null,
          maxUserMessagesPerConversation: null,
        },
        style: {
          colors: {
            light: {
              chatBackgroundColor: null,
              headerFooterBackgroundColor: null,
              footerBackgroundColor: null,
              inputBackgroundColor: null,
              inputTextColor: null,
              starterQuestionsTextColor: null,
              assistantMessageBackgroundColor: null,
              assistantMessageTextColor: null,
              userMessageBackgroundColor: null,
              userMessageTextColor: null,
              launcherBackgroundColor: null,
              chatBorderColor: null,
            },
            dark: {
              chatBackgroundColor: null,
              headerFooterBackgroundColor: null,
              footerBackgroundColor: null,
              inputBackgroundColor: null,
              inputTextColor: null,
              starterQuestionsTextColor: null,
              assistantMessageBackgroundColor: null,
              assistantMessageTextColor: null,
              userMessageBackgroundColor: null,
              userMessageTextColor: null,
              launcherBackgroundColor: null,
              chatBorderColor: null,
            },
          },
          avatarUrl: null,
          launcherSize: null,
          launcherIcon: null,
          chatBorderWidth: null,
          chatFontFamily: null,
          chatMessageFontSize: null,
          chatWidth: null,
          chatHeight: null,
          chatRadius: null,
          messageRadius: null,
          chatShadow: null,
          floatingPosition: null,
        },
        slug: 'support-bot',
        documentCount: 0,
        createdAt: '2026-10-11T12:00:00.000Z',
      },
    });
  });
});
