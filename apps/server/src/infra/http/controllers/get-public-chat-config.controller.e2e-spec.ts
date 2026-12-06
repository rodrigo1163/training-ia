import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../test/factories/make-bot-deployment';
import { OrganizationFactory } from '../../../../test/factories/make-organization';

describe('Get public chat config (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let botDeploymentFactory: BotDeploymentFactory;
  let organizationFactory: OrganizationFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, BotDeploymentFactory, OrganizationFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    botDeploymentFactory = moduleRef.get(BotDeploymentFactory);
    organizationFactory = moduleRef.get(OrganizationFactory);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /public/chat/:deploymentKey/config', async () => {
    const organization = await organizationFactory.makePrismaOrganization({
      name: 'Public Config Organization',
    });
    const bot = await botFactory.makePrismaBot({
      orgId: organization.id,
      name: 'Public Config Bot',
      chatConfig: {
        avatarUrl: null,
        avatarStorageKey: null,
        inputPlaceholder: 'Faça uma pergunta',
        submitButtonText: 'Enviar',
        showMessageTimestamps: true,
        starterQuestions: ['Como posso ajudar?'],
        generateStarterQuestionsAfterResponse: false,
        initialMessage: 'Olá!',
        headerStatusText: 'Online',
        chatBackgroundColor: null,
        headerFooterBackgroundColor: null,
        footerBackgroundColor: null,
        inputBackgroundColor: null,
        inputTextColor: null,
        starterQuestionsTextColor: null,
        assistantMessageBackgroundColor: null,
        userMessageBackgroundColor: null,
        chatWidth: null,
        chatHeight: null,
        chatRadius: null,
        messageRadius: null,
        chatShadow: null,
        floatingPosition: null,
        model: null,
        temperature: null,
        maxTokens: null,
        maxMessagesPerDay: null,
        maxUserMessagesPerConversation: null,
      },
    });
    const deployment = await botDeploymentFactory.makePrismaBotDeployment({
      botId: bot.id,
      publicKey: `public-config-${bot.id.toString()}`,
      allowedOrigins: [],
    });

    const response = await request(app.getHttpServer())
      .get(`/public/chat/${deployment.publicKey}/config`)
      .expect(200);

    expect(response.body).toEqual({
      config: expect.objectContaining({
        inputPlaceholder: 'Faça uma pergunta',
        submitButtonText: 'Enviar',
        showMessageTimestamps: true,
        starterQuestions: ['Como posso ajudar?'],
        initialMessage: 'Olá!',
        headerStatusText: 'Online',
      }),
    });
  });
});
