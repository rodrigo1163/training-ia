import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { BotFactory } from '../../../../test/factories/make-bot';
import {
  createAuthenticatedTestContext,
  type AuthenticatedTestContext,
} from '../../../../test/e2e/helpers/auth';

describe('Fetch chat conversations (E2E)', () => {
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

    const bot = await botFactory.makePrismaBot(
      {
        orgId: new UniqueEntityId(auth.organization.id),
        name: 'History Controller Bot',
      },
      new UniqueEntityId('history-controller-bot'),
    );
    await prisma.botDeployment.create({
      data: {
        id: 'history-controller-deployment',
        botId: bot.id.toString(),
        publicKey: 'history-controller-public-key',
        allowedOrigins: [],
      },
    });
    await prisma.chatConversation.create({
      data: {
        id: 'history-controller-conversation',
        deploymentId: 'history-controller-deployment',
        origin: 'https://history.example.com',
        userMessageCount: 1,
        lastMessageAt: new Date('2026-11-01T12:00:00.000Z'),
      },
    });
    await prisma.chatMessage.create({
      data: {
        id: 'history-controller-message',
        conversationId: 'history-controller-conversation',
        role: 'USER',
        status: 'COMPLETED',
        content: 'Mensagem do histórico',
      },
    });
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/conversations', async () => {
    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/history-controller-bot/conversations`,
      )
      .query({ page: 1, pageSize: 30 })
      .expect(200);

    expect(response.body).toEqual({
      conversations: [
        expect.objectContaining({
          id: 'history-controller-conversation',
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

  test('requires authentication', async () => {
    await request(app.getHttpServer())
      .get(
        `/organization/${auth.organization.slug}/bots/history-controller-bot/conversations`,
      )
      .expect(401);
  });
});
