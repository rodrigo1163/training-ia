import type { BotStyle } from '@/domain/enterprise/entities/value-objects/bot-style';

export class BotStylePresenter {
  static toHTTP(style: BotStyle) {
    return {
      ...style.toContract(),
      inputPlaceholder: style.inputPlaceholder,
      submitButtonText: style.submitButtonText,
      showMessageTimestamps: style.showMessageTimestamps,
      starterQuestions: style.starterQuestions,
      initialMessage: style.initialMessage,
      headerStatusText: style.headerStatusText,
    };
  }
}
