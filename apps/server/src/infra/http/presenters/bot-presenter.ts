import type { BotDetails } from '@/domain/enterprise/entities/value-objects/bot-details';
import { PublicChatConfigPresenter } from './public-chat-config-presenter';
import { BotStylePresenter } from './bot-style-presenter';
import { BotBehaviorPresenter } from './bot-behavior-presenter';

export class BotPresenter {
  static toHTTP(bot: BotDetails) {
    const { style: _style, ...chatConfig } =
      PublicChatConfigPresenter.toHTTP(bot);

    return {
      id: bot.botId.toString(),
      name: bot.name,
      description: bot.description,
      personality: bot.personality,
      language: bot.language,
      systemMessage: bot.systemMessage,
      avatarUrl: bot.avatarUrl,
      maxMessagesPerDay: bot.maxMessagesPerDay?.value ?? null,
      maxUserMessagesPerConversation:
        bot.maxUserMessagesPerConversation?.value ?? null,
      behavior: BotBehaviorPresenter.toHTTP(bot.behavior),
      chatConfig: {
        ...chatConfig,
        model: bot.behavior.model,
        temperature: bot.behavior.temperature,
        maxTokens: bot.behavior.maxTokens,
        maxMessagesPerDay: bot.maxMessagesPerDay?.value ?? null,
        maxUserMessagesPerConversation:
          bot.maxUserMessagesPerConversation?.value ?? null,
      },
      style: BotStylePresenter.toHTTP(bot.style),
      slug: bot.slug.value,
      documentCount: bot.documentCount,
      createdAt: bot.createdAt.toISOString(),
    };
  }
}
