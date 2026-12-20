import type { BotDetails } from '@/domain/enterprise/entities/value-objects/bot-details';

export class PublicChatConfigPresenter {
  static toHTTP(
    bot: BotDetails,
    starterQuestions = bot.style.starterQuestions,
  ) {
    return {
      avatarUrl: bot.avatarUrl,
      inputPlaceholder: bot.style.inputPlaceholder,
      submitButtonText: bot.style.submitButtonText,
      showMessageTimestamps: bot.style.showMessageTimestamps,
      starterQuestions,
      generateStarterQuestionsAfterResponse:
        bot.behavior.generateStarterQuestionsAfterResponse,
      initialMessage: bot.style.initialMessage,
      assistantName: null,
      headerStatusText: bot.style.headerStatusText,
      style: bot.style.toContract(),
    };
  }
}
