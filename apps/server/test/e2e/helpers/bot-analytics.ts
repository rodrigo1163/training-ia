import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../factories/make-bot';
import { BotDeploymentFactory } from '../../factories/make-bot-deployment';
import {
  ChatConversationFactory,
  ChatMessageFactory,
} from '../../factories/make-chat';
import type { AuthenticatedTestContext } from './auth';

export async function createBotAnalyticsFixture(
  botFactory: BotFactory,
  botDeploymentFactory: BotDeploymentFactory,
  chatConversationFactory: ChatConversationFactory,
  chatMessageFactory: ChatMessageFactory,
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
  const deployment = await botDeploymentFactory.makePrismaBotDeployment(
    {
      botId: bot.id,
      publicKey: `analytics-${suffix}-public-key`,
      allowedOrigins: [],
    },
    new UniqueEntityId(`analytics-${suffix}-deployment`),
  );
  const conversation = await chatConversationFactory.makePrismaChatConversation(
    {
      deploymentId: deployment.id,
      origin: 'https://analytics.example.com',
      userMessageCount: 1,
      lastMessageAt: new Date('2026-11-10T12:01:00.000Z'),
      createdAt: new Date('2026-11-10T12:00:00.000Z'),
    },
    new UniqueEntityId(`analytics-${suffix}-conversation`),
  );
  await chatMessageFactory.makePrismaChatMessages([
    {
      id: new UniqueEntityId(`analytics-${suffix}-welcome`),
      conversationId: conversation.id,
      role: 'ASSISTANT',
      status: 'COMPLETED',
      content: 'Bem-vindo',
      createdAt: new Date('2026-11-10T12:00:00.000Z'),
    },
    {
      id: new UniqueEntityId(`analytics-${suffix}-question`),
      conversationId: conversation.id,
      role: 'USER',
      status: 'COMPLETED',
      content: 'Como funciona?',
      createdAt: new Date('2026-11-10T12:01:00.000Z'),
    },
    {
      id: new UniqueEntityId(`analytics-${suffix}-answer`),
      conversationId: conversation.id,
      role: 'ASSISTANT',
      status: 'COMPLETED',
      content: 'Funciona assim.',
      model: 'openai/gpt-4o-mini',
      createdAt: new Date('2026-11-10T12:02:00.000Z'),
    },
  ]);

  return {
    botSlug: bot.slug.value,
    bot,
    conversationId: conversation.id.toString(),
  };
}
