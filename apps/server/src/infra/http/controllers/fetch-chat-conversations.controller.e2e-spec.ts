import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../test/factories/make-bot-deployment';
import {
  ChatConversationFactory,
  ChatMessageFactory,
} from '../../../../test/factories/make-chat';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Fetch chat conversations (E2E)', () => {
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

  test('[GET] /organization/:orgSlug/bots/:botSlug/conversations', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const suffix = randomUUID();
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'History Controller Bot',
    });
    const deployment = await botDeploymentFactory.makePrismaBotDeployment(
      {
        botId: bot.id,
        publicKey: `history-controller-public-key-${suffix}`,
        allowedOrigins: [],
      },
      new UniqueEntityId(`history-controller-deployment-${suffix}`),
    );
    const conversation =
      await chatConversationFactory.makePrismaChatConversation(
        {
          deploymentId: deployment.id,
          origin: 'https://history.example.com',
          userMessageCount: 1,
          lastMessageAt: new Date('2026-11-01T12:00:00.000Z'),
        },
        new UniqueEntityId(`history-controller-conversation-${suffix}`),
      );
    await chatMessageFactory.makePrismaChatMessage(
      {
        conversationId: conversation.id,
        role: 'USER',
        status: 'COMPLETED',
        content: 'Mensagem do histórico',
      },
      new UniqueEntityId(`history-controller-message-${suffix}`),
    );

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/conversations`,
      )
      .query({ page: 1, pageSize: 30 })
      .expect(200);

    expect(response.body).toEqual({
      conversations: [
        expect.objectContaining({
          id: conversation.id.toString(),
          origin: 'https://history.example.com',
          userMessageCount: 1,
          lastMessage: expect.objectContaining({
            content: 'Mensagem do histórico',
            role: 'USER',
          }),
        }),
      ],
      pagination: { page: 1, pageSize: 30, totalItems: 1 },
    });
  });
});
