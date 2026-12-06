import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../test/factories/make-bot-deployment';
import {
  ChatConversationFactory,
  ChatMessageFactory,
} from '../../../../test/factories/make-chat';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Fetch chat messages (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let botDeploymentFactory: BotDeploymentFactory;
  let chatConversationFactory: ChatConversationFactory;
  let chatMessageFactory: ChatMessageFactory;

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

  test('[GET] /organization/:orgSlug/bots/:botSlug/conversations/:conversationId/messages', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const suffix = randomUUID();
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Messages Controller Bot',
    });
    const deployment = await botDeploymentFactory.makePrismaBotDeployment(
      {
        botId: bot.id,
        publicKey: `messages-controller-public-key-${suffix}`,
        allowedOrigins: [],
      },
      new UniqueEntityId(`messages-controller-deployment-${suffix}`),
    );
    const conversation =
      await chatConversationFactory.makePrismaChatConversation(
        {
          deploymentId: deployment.id,
          origin: 'https://messages.example.com',
          userMessageCount: 2,
          lastMessageAt: new Date('2026-11-02T12:00:00.000Z'),
        },
        new UniqueEntityId(`messages-controller-conversation-${suffix}`),
      );
    await chatMessageFactory.makePrismaChatMessages([
      {
        id: new UniqueEntityId(`messages-controller-message-1-${suffix}`),
        conversationId: conversation.id,
        role: 'USER',
        status: 'COMPLETED',
        content: 'Primeira pergunta',
      },
      {
        id: new UniqueEntityId(`messages-controller-message-2-${suffix}`),
        conversationId: conversation.id,
        role: 'ASSISTANT',
        status: 'COMPLETED',
        content: 'Primeira resposta',
      },
    ]);

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/conversations/${conversation.id.toString()}/messages`,
      )
      .query({ page: 1, pageSize: 100 })
      .expect(200);

    expect(response.body).toEqual({
      messages: [
        expect.objectContaining({
          id: expect.stringContaining('messages-controller-message-1-'),
          content: 'Primeira pergunta',
        }),
        expect.objectContaining({
          id: expect.stringContaining('messages-controller-message-2-'),
          content: 'Primeira resposta',
        }),
      ],
      pagination: { page: 1, pageSize: 100, totalItems: 2 },
    });
  });
});
