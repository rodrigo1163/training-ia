import type { BotBehavior } from '@/domain/enterprise/entities/value-objects/bot-behavior';

export class BotBehaviorPresenter {
  static toHTTP(behavior: BotBehavior) {
    return {
      personality: behavior.personality,
      language: behavior.language,
      systemMessage: behavior.systemMessage,
      generateStarterQuestionsAfterResponse: behavior.generateStarterQuestionsAfterResponse,
      model: behavior.model,
      temperature: behavior.temperature,
      maxTokens: behavior.maxTokens,
    };
  }
}
