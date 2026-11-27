import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { BotPresenter } from './bot-presenter';

describe('Bot presenter', () => {
  it('serializes the public bot contract with style separated from chat config', () => {
    const response = BotPresenter.toHTTP(
      makeBot(
        {
          orgId: new UniqueEntityId('organization-1'),
          name: 'Support Bot',
          documentCount: 3,
          createdAt: new Date('2026-10-11T12:00:00.000Z'),
        },
        new UniqueEntityId('bot-1'),
      ),
    );

    expect(response).toMatchObject({
      id: 'bot-1',
      name: 'Support Bot',
      chatConfig: {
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
        avatarUrl: null,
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
