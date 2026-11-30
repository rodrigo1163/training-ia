import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type {
  ChatRepository,
  ChatConversationSummary,
  CompleteAssistantInput,
  CreateChatTurnInput,
  CreatedChatTurn,
} from '../repositories/chat-repository';
import { BotDeployment } from '../../enterprise/entities/bot-deployment';
import { ChatConversation } from '../../enterprise/entities/chat-conversation';
import { OrganizationMember } from '../../enterprise/entities/organization-member';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotDeploymentRepository } from '../../../../test/repositories/in-memory-bot-deployment-repository';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { FetchChatConversationsUseCase } from './fetch-chat-conversations';

class FakeChatRepository implements ChatRepository {
  summaries: ChatConversationSummary[] = [];
  input: { deploymentId: string; page: number; pageSize: number } | null = null;

  async findManyConversationSummariesByDeploymentId(
    deploymentId: string,
    params: { page: number; pageSize: number },
  ) {
    this.input = { deploymentId, ...params };
    return { items: this.summaries, totalItems: this.summaries.length };
  }

  async findManyMessagesByConversationId() {
    return { items: [], totalItems: 0 };
  }

  async findConversationByIdAndDeploymentId() {
    return null;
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

describe('FetchChatConversationsUseCase', () => {
  it('lists conversations for the bot deployment using the requested page', async () => {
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
    const conversation = ChatConversation.create(
      { deploymentId: deployment.id, origin: 'https://example.com' },
      new UniqueEntityId('conversation-1'),
    );
    chats.summaries = [{ conversation, lastMessage: null }];
    await bots.create(bot);
    await deployments.create(deployment);

    const result = await new FetchChatConversationsUseCase(
      bots,
      deployments,
      chats,
    ).execute({
      organizationMember: makeMember('org-1'),
      botSlug: 'history-bot',
      pagination: { page: 2, pageSize: 30 },
    });

    if (result.isLeft()) throw result.value;

    expect(result.value.items).toEqual(chats.summaries);
    expect(chats.input).toEqual({
      deploymentId: 'deployment-1',
      page: 2,
      pageSize: 30,
    });
  });

  it('returns an empty page when the bot has no deployment', async () => {
    const bots = new InMemoryBotRepository();
    const deployments = new InMemoryBotDeploymentRepository();
    const chats = new FakeChatRepository();
    await bots.create(
      makeBot(
        { orgId: new UniqueEntityId('org-1'), name: 'History Bot' },
        new UniqueEntityId('bot-1'),
      ),
    );

    const result = await new FetchChatConversationsUseCase(
      bots,
      deployments,
      chats,
    ).execute({
      organizationMember: makeMember('org-1'),
      botSlug: 'history-bot',
      pagination: { page: 1, pageSize: 30 },
    });

    if (result.isLeft()) throw result.value;

    expect(result.value).toEqual({ items: [], totalItems: 0 });
    expect(chats.input).toBeNull();
  });

  it('does not expose a bot from another organization', async () => {
    const bots = new InMemoryBotRepository();
    const deployments = new InMemoryBotDeploymentRepository();
    const chats = new FakeChatRepository();
    await bots.create(
      makeBot(
        { orgId: new UniqueEntityId('org-2'), name: 'History Bot' },
        new UniqueEntityId('bot-1'),
      ),
    );

    const result = await new FetchChatConversationsUseCase(
      bots,
      deployments,
      chats,
    ).execute({
      organizationMember: makeMember('org-1'),
      botSlug: 'history-bot',
      pagination: { page: 1, pageSize: 30 },
    });

    expect(result.isLeft()).toBe(true);
    expect(chats.input).toBeNull();
  });
});
