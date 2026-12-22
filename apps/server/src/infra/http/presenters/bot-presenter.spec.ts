import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { BotDetails } from '@/domain/enterprise/entities/value-objects/bot-details';
import { BotBehavior } from '@/domain/enterprise/entities/value-objects/bot-behavior';
import { BotStyle } from '@/domain/enterprise/entities/value-objects/bot-style';
import { BotPresenter } from './bot-presenter';

describe('Bot presenter', () => {
  it('serializes the public bot contract with style separated from chat config', () => {
    const bot = makeBot(
      {
        orgId: new UniqueEntityId('organization-1'),
        name: 'Support Bot',
        createdAt: new Date('2026-10-11T12:00:00.000Z'),
      },
      new UniqueEntityId('bot-1'),
    );
    const response = BotPresenter.toHTTP(
      BotDetails.create({
        botId: bot.id,
        orgId: bot.orgId,
        name: bot.name,
        description: bot.description,
        autoUpdateKnowledgeDescription: bot.autoUpdateKnowledgeDescription,
        knowledgeDescriptionStatus: bot.knowledgeDescriptionStatus,
        knowledgeDescriptionStatusUpdatedAt:
          bot.knowledgeDescriptionStatusUpdatedAt,
        avatarUrl: bot.avatarUrl,
        avatarStorageKey: bot.avatarStorageKey,
        maxMessagesPerDay: bot.maxMessagesPerDay,
        maxUserMessagesPerConversation: bot.maxUserMessagesPerConversation,
        behavior: BotBehavior.createDefault(),
        style: BotStyle.createDefault(),
        slug: bot.slug,
        documentCount: 3,
        createdAt: bot.createdAt,
        updatedAt: bot.updatedAt,
      }),
    );

    expect(response).toMatchObject({
      id: 'bot-1',
      name: 'Support Bot',
      knowledgeDescriptionStatus: 'IDLE',
      chatConfig: {
        avatarUrl: null,
        inputPlaceholder: null,
        submitButtonText: null,
        showMessageTimestamps: false,
        starterQuestions: [],
        generateStarterQuestionsAfterResponse: false,
        initialMessage: null,
        assistantName: null,
        headerStatusText: null,
        model: null,
        temperature: null,
        maxTokens: null,
        maxMessagesPerDay: null,
        maxUserMessagesPerConversation: null,
      },
      style: {
        launcherSize: null,
        launcherIcon: null,
        chatBorderWidth: null,
        chatFontFamily: null,
        chatMessageFontSize: null,
        chatWidth: null,
        chatHeight: null,
        chatRadius: null,
        messageRadius: null,
        chatShadow: null,
        floatingPosition: null,
      },
      slug: 'support-bot',
      documentCount: 3,
      createdAt: '2026-10-11T12:00:00.000Z',
    });
    expect(response.style.colors.light).toEqual(response.style.colors.dark);
  });
});
