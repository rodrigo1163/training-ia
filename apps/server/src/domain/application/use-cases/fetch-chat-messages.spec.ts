import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type {
  ChatRepository,
  ChatConversationSummary,
  CompleteAssistantInput,
  CreateChatTurnInput,
  CreatedChatTurn,
} from '../repositories/chat-repository';
import { ChatMessage } from '../../enterprise/entities/chat-message';
import { BotDeployment } from '../../enterprise/entities/bot-deployment';
import { ChatConversation } from '../../enterprise/entities/chat-conversation';
import { OrganizationMember } from '../../enterprise/entities/organization-member';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotDeploymentRepository } from '../../../../test/repositories/in-memory-bot-deployment-repository';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { FetchChatMessagesUseCase } from './fetch-chat-messages';

class FakeChatRepository implements ChatRepository {
  messages: ChatMessage[] = [];
  conversation: ChatConversation | null = null;
  input: { conversationId: string; page: number; pageSize: number } | null =
    null;

  async findConversationByIdAndDeploymentId(id: string, deploymentId: string) {
    return this.conversation?.id.toString() === id &&
      this.conversation.deploymentId.toString() === deploymentId
      ? this.conversation
      : null;
  }

  async findManyMessagesByConversationId(
    conversationId: string,
    params: { page: number; pageSize: number },
  ) {
    this.input = { conversationId, ...params };
    return { items: this.messages, totalItems: this.messages.length };
  }

  async findManyConversationSummariesByDeploymentId(): Promise<{
    items: ChatConversationSummary[];
    totalItems: number;
  }> {
    return { items: [], totalItems: 0 };
  }

  async findMessageByIdAndConversationId() {
    return null;
  }
  async findMessageByClientMessageId() {
    return null;
  }
  async hasActiveAssistant() {
    return false;
  }
  async createTurn(_input: CreateChatTurnInput): Promise<CreatedChatTurn> {
    throw new Error('Not used by this test.');
  }
  async findRecentCompletedMessages() {
    return [];
  }
  async markAssistantStreaming() {}
  async completeAssistant(_input: CompleteAssistantInput) {}
  async failAssistant() {}
}

function makeMember(orgId: string) {
  return OrganizationMember.create({
    orgId: new UniqueEntityId(orgId),
    userId: new UniqueEntityId('user-1'),
    role: 'member',
  });
}

describe('FetchChatMessagesUseCase', () => {
  it('lists messages only after confirming the conversation belongs to the bot', async () => {
    const bots = new InMemoryBotRepository();
    const deployments = new InMemoryBotDeploymentRepository();
    const chats = new FakeChatRepository();
    const bot = makeBot(
      { orgId: new UniqueEntityId('org-1'), name: 'History Bot' },
      new UniqueEntityId('bot-1'),
    );
    const deployment = BotDeployment.create(
      { botId: bot.id, publicKey: 'public-key' },
      new UniqueEntityId('deployment-1'),
    );
    chats.messages = [
      ChatMessage.create({
        conversationId: new UniqueEntityId('conversation-1'),
        role: 'USER',
        status: 'COMPLETED',
        content: 'Olá',
      }),
    ];
    chats.conversation = ChatConversation.create(
      { deploymentId: deployment.id, origin: 'https://example.com' },
      new UniqueEntityId('conversation-1'),
    );
    await bots.create(bot);
    await deployments.create(deployment);

    const result = await new FetchChatMessagesUseCase(
      bots,
      deployments,
      chats,
    ).execute({
      organizationMember: makeMember('org-1'),
      botSlug: 'history-bot',
      conversationId: 'conversation-1',
      pagination: { page: 1, pageSize: 100 },
    });

    if (result.isLeft()) throw result.value;

    expect(result.value.items).toEqual(chats.messages);
    expect(chats.input).toEqual({
      conversationId: 'conversation-1',
      page: 1,
      pageSize: 100,
    });
  });

  it('rejects a conversation that belongs to another deployment', async () => {
    const bots = new InMemoryBotRepository();
    const deployments = new InMemoryBotDeploymentRepository();
    const chats = new FakeChatRepository();
    const bot = makeBot(
      { orgId: new UniqueEntityId('org-1'), name: 'History Bot' },
      new UniqueEntityId('bot-1'),
    );
    await bots.create(bot);
    await deployments.create(
      BotDeployment.create(
        { botId: bot.id, publicKey: 'public-key' },
        new UniqueEntityId('deployment-1'),
      ),
    );

    const result = await new FetchChatMessagesUseCase(
      bots,
      deployments,
      chats,
    ).execute({
      organizationMember: makeMember('org-1'),
      botSlug: 'history-bot',
      conversationId: 'conversation-from-another-bot',
      pagination: { page: 1, pageSize: 100 },
    });

    expect(result.isLeft()).toBe(true);
    expect(chats.input).toBeNull();
  });
});
