import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../../../test/factories/make-bot';
import {
  createAuthenticatedTestContext,
  type AuthenticatedTestContext,
} from '../../../../test/e2e/helpers/auth';

describe('Fetch chat messages (E2E)', () => {
  let app: INestApplication;
  let auth: AuthenticatedTestContext;
  let prisma: PrismaService;
  let botFactory: BotFactory;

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

    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Messages Controller Bot',
    });
    await prisma.botDeployment.create({
      data: {
        id: 'messages-controller-deployment',
        botId: bot.id.toString(),
        publicKey: 'messages-controller-public-key',
        allowedOrigins: [],
      },
    });
    await prisma.chatConversation.create({
      data: {
        id: 'messages-controller-conversation',
        deploymentId: 'messages-controller-deployment',
        origin: 'https://messages.example.com',
        userMessageCount: 2,
        lastMessageAt: new Date('2026-11-02T12:00:00.000Z'),
      },
    });
    await prisma.chatMessage.createMany({
      data: [
        {
          id: 'messages-controller-message-1',
          conversationId: 'messages-controller-conversation',
          role: 'USER',
          status: 'COMPLETED',
          content: 'Primeira pergunta',
        },
        {
          id: 'messages-controller-message-2',
          conversationId: 'messages-controller-conversation',
          role: 'ASSISTANT',
          status: 'COMPLETED',
          content: 'Primeira resposta',
        },
      ],
    });
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/conversations/:conversationId/messages', async () => {
    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/messages-controller-bot/conversations/messages-controller-conversation/messages`,
      )
      .query({ page: 1, pageSize: 100 })
      .expect(200);

    expect(response.body).toEqual({
      messages: [
        expect.objectContaining({
          id: 'messages-controller-message-1',
          content: 'Primeira pergunta',
        }),
        expect.objectContaining({
          id: 'messages-controller-message-2',
          content: 'Primeira resposta',
        }),
      ],
      pagination: { page: 1, pageSize: 100, totalItems: 2 },
    });
  });

  test('returns not found for a conversation outside the bot', async () => {
    await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/messages-controller-bot/conversations/unknown-conversation/messages`,
      )
      .query({ page: 1, pageSize: 100 })
      .expect(404);
  });
});
