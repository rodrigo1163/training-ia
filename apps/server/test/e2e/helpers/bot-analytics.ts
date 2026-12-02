import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { PrismaService } from '@/infra/database/prisma/prisma.service';
import { BotFactory } from '../../factories/make-bot';
import type { AuthenticatedTestContext } from './auth';

export async function createBotAnalyticsFixture(
  prisma: PrismaService,
  botFactory: BotFactory,
  auth: AuthenticatedTestContext,
  suffix: string,
) {
  const bot = await botFactory.makePrismaBot(
    {
      orgId: new UniqueEntityId(auth.organization.id),
      name: `Analytics ${suffix}`,
    },
    new UniqueEntityId(`analytics-${suffix}-bot-id`),
  );
  const deploymentId = `analytics-${suffix}-deployment`;
  const conversationId = `analytics-${suffix}-conversation`;

  await prisma.botDeployment.create({
    data: {
      id: deploymentId,
      botId: bot.id.toString(),
      publicKey: `analytics-${suffix}-public-key`,
      allowedOrigins: [],
    },
  });
  await prisma.chatConversation.create({
    data: {
      id: conversationId,
      deploymentId,
      origin: 'https://analytics.example.com',
      userMessageCount: 1,
      lastMessageAt: new Date('2026-11-10T12:01:00.000Z'),
      createdAt: new Date('2026-11-10T12:00:00.000Z'),
    },
  });
  await prisma.chatMessage.createMany({
    data: [
      {
        id: `analytics-${suffix}-welcome`,
        conversationId,
        role: 'ASSISTANT',
        status: 'COMPLETED',
        content: 'Bem-vindo',
        createdAt: new Date('2026-11-10T12:00:00.000Z'),
      },
      {
        id: `analytics-${suffix}-question`,
        conversationId,
        role: 'USER',
        status: 'COMPLETED',
        content: 'Como funciona?',
        createdAt: new Date('2026-11-10T12:01:00.000Z'),
      },
      {
        id: `analytics-${suffix}-answer`,
        conversationId,
        role: 'ASSISTANT',
        status: 'COMPLETED',
        content: 'Funciona assim.',
        model: 'openai/gpt-4o-mini',
        createdAt: new Date('2026-11-10T12:02:00.000Z'),
      },
    ],
  });

  return { botSlug: bot.slug.value, bot };
}
