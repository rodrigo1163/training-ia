import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { createDefaultChatConfig } from '@/domain/enterprise/entities/value-objects/chat-config';
import { ChatRepository } from '@/domain/application/repositories/chat-repository';
import {
  ChatConversationMessageLimitReachedError,
  ChatDailyMessageLimitReachedError,
  DuplicateChatMessageError,
} from '@/domain/application/use-cases/errors/public-chat-errors';
import { BotFactory } from '../../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../../test/factories/make-bot-deployment';
import {
  ChatConversationFactory,
  ChatMessageFactory,
} from '../../../../../test/factories/make-chat';
import { OrganizationFactory } from '../../../../../test/factories/make-organization';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';

describe('PrismaChatRepository (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let botFactory: BotFactory;
  let botDeploymentFactory: BotDeploymentFactory;
  let chatConversationFactory: ChatConversationFactory;
  let chatMessageFactory: ChatMessageFactory;
  let organizationFactory: OrganizationFactory;
  let chats: ChatRepository;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [
        BotFactory,
        BotDeploymentFactory,
        ChatConversationFactory,
        ChatMessageFactory,
        OrganizationFactory,
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    prisma = moduleRef.get(PrismaService);
    botFactory = moduleRef.get(BotFactory);
    botDeploymentFactory = moduleRef.get(BotDeploymentFactory);
    chatConversationFactory = moduleRef.get(ChatConversationFactory);
    chatMessageFactory = moduleRef.get(ChatMessageFactory);
    organizationFactory = moduleRef.get(OrganizationFactory);
    chats = moduleRef.get(ChatRepository);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function makeLimitedDeployment(input: {
    dailyLimit: number | null;
    conversationLimit: number | null;
  }) {
    const organization = await organizationFactory.makePrismaOrganization({
      name: 'Chat Repository E2E Organization',
    });
    const bot = await botFactory.makePrismaBot({
      orgId: organization.id,
      chatConfig: {
        ...createDefaultChatConfig().toObject(),
        maxMessagesPerDay: input.dailyLimit,
        maxUserMessagesPerConversation: input.conversationLimit,
      },
    });
    const deploymentKey = `chat-repository-${randomUUID()}`;
    const deploymentId = randomUUID();

    await botDeploymentFactory.makePrismaBotDeployment(
      {
        botId: bot.id,
        publicKey: deploymentKey,
        allowedOrigins: ['https://e2e.example.com'],
      },
      new UniqueEntityId(deploymentId),
    );

    return {
      botId: bot.id.toString(),
      deploymentId,
    };
  }

  function turnInput(input: {
    botId: string;
    deploymentId: string;
    clientMessageId: string;
    conversationId?: string;
    initialMessage?: string;
    dailyLimit: number | null;
    conversationLimit: number | null;
  }) {
    return {
      botId: input.botId,
      deploymentId: input.deploymentId,
      conversationId: input.conversationId,
      origin: 'https://e2e.example.com',
      clientMessageId: input.clientMessageId,
      content: 'Mensagem de teste',
      initialMessage:
        input.initialMessage ?? 'Hello! 👋 How can I help you today?',
      maxMessagesPerDay: input.dailyLimit,
      maxUserMessagesPerConversation: input.conversationLimit,
    };
  }

  it('reserves the daily limit atomically for concurrent new conversations', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: 1,
      conversationLimit: null,
    });

    const results = await Promise.allSettled([
      chats.createTurn(
        turnInput({
          ...deployment,
          clientMessageId: randomUUID(),
          dailyLimit: 1,
          conversationLimit: null,
        }),
      ),
      chats.createTurn(
        turnInput({
          ...deployment,
          clientMessageId: randomUUID(),
          dailyLimit: 1,
          conversationLimit: null,
        }),
      ),
    ]);

    expect(
      results.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    expect(rejected?.status === 'rejected' && rejected.reason).toBeInstanceOf(
      ChatDailyMessageLimitReachedError,
    );

    await expect(
      prisma.chatMessage.count({
        where: {
          conversation: { deploymentId: deployment.deploymentId },
          role: 'USER',
        },
      }),
    ).resolves.toBe(1);
  });

  it('rejects the next accepted user message when a conversation limit is reached', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: null,
      conversationLimit: 1,
    });
    const firstTurn = await chats.createTurn(
      turnInput({
        ...deployment,
        clientMessageId: randomUUID(),
        dailyLimit: null,
        conversationLimit: 1,
      }),
    );

    await expect(
      chats.createTurn(
        turnInput({
          ...deployment,
          clientMessageId: randomUUID(),
          conversationId: firstTurn.conversation.id.toString(),
          dailyLimit: null,
          conversationLimit: 1,
        }),
      ),
    ).rejects.toBeInstanceOf(ChatConversationMessageLimitReachedError);

    await expect(
      prisma.chatMessage.count({
        where: {
          conversationId: firstTurn.conversation.id.toString(),
          role: 'USER',
        },
      }),
    ).resolves.toBe(1);
  });

  it('allows one concurrent turn while keeping one active assistant', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: null,
      conversationLimit: 2,
    });
    const firstTurn = await chats.createTurn(
      turnInput({
        ...deployment,
        clientMessageId: randomUUID(),
        dailyLimit: null,
        conversationLimit: 2,
      }),
    );
    await chats.completeAssistant({
      assistantMessageId: firstTurn.assistantMessage.id.toString(),
      content: 'Resposta inicial',
      model: 'test-model',
      citations: [],
    });

    const results = await Promise.allSettled([
      chats.createTurn(
        turnInput({
          ...deployment,
          clientMessageId: randomUUID(),
          conversationId: firstTurn.conversation.id.toString(),
          dailyLimit: null,
          conversationLimit: 2,
        }),
      ),
      chats.createTurn(
        turnInput({
          ...deployment,
          clientMessageId: randomUUID(),
          conversationId: firstTurn.conversation.id.toString(),
          dailyLimit: null,
          conversationLimit: 2,
        }),
      ),
    ]);

    expect(
      results.filter((result) => result.status === 'fulfilled'),
    ).toHaveLength(1);
    const rejected = results.find((result) => result.status === 'rejected');
    const rejectedReason =
      rejected?.status === 'rejected' ? rejected.reason : null;
    expect(
      rejectedReason instanceof ChatConversationMessageLimitReachedError ||
        (typeof rejectedReason === 'object' &&
          rejectedReason !== null &&
          'code' in rejectedReason &&
          rejectedReason.code === 'P2002'),
    ).toBe(true);

    await expect(
      prisma.chatConversation.findUnique({
        where: { id: firstTurn.conversation.id.toString() },
      }),
    ).resolves.toMatchObject({ userMessageCount: 2 });
  });

  it('does not reserve usage twice for a duplicate client message id', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: 2,
      conversationLimit: null,
    });
    const clientMessageId = randomUUID();

    await chats.createTurn(
      turnInput({
        ...deployment,
        clientMessageId,
        dailyLimit: 2,
        conversationLimit: null,
      }),
    );

    await expect(
      chats.createTurn(
        turnInput({
          ...deployment,
          clientMessageId,
          dailyLimit: 2,
          conversationLimit: null,
        }),
      ),
    ).rejects.toBeInstanceOf(DuplicateChatMessageError);

    await expect(
      prisma.chatDailyUsage.findMany({ where: { botId: deployment.botId } }),
    ).resolves.toEqual([expect.objectContaining({ userMessageCount: 1 })]);
  });

  it('persists the initial assistant message without consuming the user message limit', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: 1,
      conversationLimit: 1,
    });
    const turn = await chats.createTurn(
      turnInput({
        ...deployment,
        clientMessageId: randomUUID(),
        initialMessage: 'Bem-vindo!',
        dailyLimit: 1,
        conversationLimit: 1,
      }),
    );

    await expect(
      prisma.chatConversation.findUnique({
        where: { id: turn.conversation.id.toString() },
      }),
    ).resolves.toMatchObject({ userMessageCount: 1 });

    await expect(
      prisma.chatMessage.findMany({
        where: { conversationId: turn.conversation.id.toString() },
        orderBy: { createdAt: 'asc' },
      }),
    ).resolves.toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          role: 'ASSISTANT',
          status: 'COMPLETED',
          content: 'Bem-vindo!',
          clientMessageId: null,
        }),
        expect.objectContaining({
          role: 'USER',
          status: 'COMPLETED',
          content: 'Mensagem de teste',
        }),
        expect.objectContaining({
          role: 'ASSISTANT',
          status: 'PENDING',
          content: '',
        }),
      ]),
    );
  });

  it('keeps the accepted usage after a later assistant failure', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: 1,
      conversationLimit: 1,
    });
    const turn = await chats.createTurn(
      turnInput({
        ...deployment,
        clientMessageId: randomUUID(),
        dailyLimit: 1,
        conversationLimit: 1,
      }),
    );

    await chats.failAssistant(
      turn.assistantMessage.id.toString(),
      'generation_failed',
      'Não foi possível gerar a resposta.',
    );

    await expect(
      prisma.chatDailyUsage.findMany({ where: { botId: deployment.botId } }),
    ).resolves.toEqual([expect.objectContaining({ userMessageCount: 1 })]);
    await expect(
      prisma.chatConversation.findUnique({
        where: { id: turn.conversation.id.toString() },
      }),
    ).resolves.toMatchObject({ userMessageCount: 1 });
  });

  it('excludes the current message before applying the history limit', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: null,
      conversationLimit: null,
    });
    const conversationId = randomUUID();
    const currentMessageId = randomUUID();
    const createdAt = new Date('2026-01-01T00:00:00.000Z');
    const previousMessages = Array.from({ length: 21 }, (_, index) => ({
      id: randomUUID(),
      conversationId,
      role: index % 2 === 0 ? ('USER' as const) : ('ASSISTANT' as const),
      status: 'COMPLETED' as const,
      content: `Mensagem anterior ${index + 1}`,
      clientMessageId: index % 2 === 0 ? randomUUID() : null,
      createdAt: new Date(createdAt.getTime() + (index + 1) * 1_000),
    }));

    await chatConversationFactory.makePrismaChatConversation(
      {
        deploymentId: new UniqueEntityId(deployment.deploymentId),
        origin: 'https://e2e.example.com',
        userMessageCount: 11,
        lastMessageAt: previousMessages.at(-1)!.createdAt,
      },
      new UniqueEntityId(conversationId),
    );
    await chatMessageFactory.makePrismaChatMessages(
      [
        ...previousMessages,
        {
          id: new UniqueEntityId(currentMessageId),
          conversationId: new UniqueEntityId(conversationId),
          clientMessageId: randomUUID(),
          role: 'USER' as const,
          status: 'COMPLETED' as const,
          content: 'Pergunta atual',
          createdAt: new Date(createdAt.getTime() + 22_000),
        },
      ].map((message) => ({
        ...message,
        id: new UniqueEntityId(message.id.toString()),
        conversationId: new UniqueEntityId(message.conversationId.toString()),
      })),
    );

    const history = await chats.findRecentCompletedMessages(
      conversationId,
      currentMessageId,
      20,
    );

    expect(history).toHaveLength(20);
    expect(history.map((message) => message.content)).toEqual(
      previousMessages.slice(1).map((message) => message.content),
    );
    expect(history).not.toContainEqual(
      expect.objectContaining({
        id: expect.anything(),
        content: 'Pergunta atual',
      }),
    );
  });

  it('lists conversation summaries in reverse chronological order with pagination', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: null,
      conversationLimit: null,
    });
    const olderAt = new Date('2026-01-01T10:00:00.000Z');
    const newerAt = new Date('2026-01-01T11:00:00.000Z');

    await chatConversationFactory.makePrismaChatConversation(
      {
        deploymentId: new UniqueEntityId(deployment.deploymentId),
        origin: 'https://older.example.com',
        userMessageCount: 1,
        lastMessageAt: olderAt,
        createdAt: olderAt,
        updatedAt: olderAt,
      },
      new UniqueEntityId('history-older-conversation'),
    );
    await chatConversationFactory.makePrismaChatConversation(
      {
        deploymentId: new UniqueEntityId(deployment.deploymentId),
        origin: 'https://newer.example.com',
        userMessageCount: 1,
        lastMessageAt: newerAt,
        createdAt: newerAt,
        updatedAt: newerAt,
      },
      new UniqueEntityId('history-newer-conversation'),
    );
    await chatMessageFactory.makePrismaChatMessages([
      {
        id: new UniqueEntityId('history-older-message'),
        conversationId: new UniqueEntityId('history-older-conversation'),
        role: 'USER',
        status: 'COMPLETED',
        content: 'Mensagem mais antiga',
        createdAt: olderAt,
        updatedAt: olderAt,
      },
      {
        id: new UniqueEntityId('history-newer-message'),
        conversationId: new UniqueEntityId('history-newer-conversation'),
        role: 'USER',
        status: 'COMPLETED',
        content: 'Mensagem mais recente',
        createdAt: newerAt,
        updatedAt: newerAt,
      },
    ]);

    const result = await chats.findManyConversationSummariesByDeploymentId(
      deployment.deploymentId,
      { page: 1, pageSize: 1 },
    );

    expect(result.totalItems).toBe(2);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]?.conversation.id.toString()).toBe(
      'history-newer-conversation',
    );
    expect(result.items[0]?.lastMessage?.content).toBe('Mensagem mais recente');
  });

  it('lists conversation messages in chronological order with pagination', async () => {
    const deployment = await makeLimitedDeployment({
      dailyLimit: null,
      conversationLimit: null,
    });
    const conversationId = 'history-messages-conversation';
    const baseDate = new Date('2026-02-01T10:00:00.000Z');

    await chatConversationFactory.makePrismaChatConversation(
      {
        deploymentId: new UniqueEntityId(deployment.deploymentId),
        origin: 'https://messages.example.com',
        lastMessageAt: new Date(baseDate.getTime() + 2_000),
      },
      new UniqueEntityId(conversationId),
    );
    await chatMessageFactory.makePrismaChatMessages([
      {
        id: new UniqueEntityId('history-message-1'),
        conversationId: new UniqueEntityId(conversationId),
        role: 'USER',
        status: 'COMPLETED',
        content: 'Primeira mensagem',
        createdAt: baseDate,
        updatedAt: baseDate,
      },
      {
        id: new UniqueEntityId('history-message-2'),
        conversationId: new UniqueEntityId(conversationId),
        role: 'ASSISTANT',
        status: 'COMPLETED',
        content: 'Segunda mensagem',
        createdAt: new Date(baseDate.getTime() + 1_000),
        updatedAt: new Date(baseDate.getTime() + 1_000),
      },
      {
        id: new UniqueEntityId('history-message-3'),
        conversationId: new UniqueEntityId(conversationId),
        role: 'USER',
        status: 'COMPLETED',
        content: 'Terceira mensagem',
        createdAt: new Date(baseDate.getTime() + 2_000),
        updatedAt: new Date(baseDate.getTime() + 2_000),
      },
    ]);

    const result = await chats.findManyMessagesByConversationId(
      conversationId,
      { page: 2, pageSize: 2 },
    );

    expect(result.totalItems).toBe(3);
    expect(result.items.map((message) => message.content)).toEqual([
      'Terceira mensagem',
    ]);
  });
});
