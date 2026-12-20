import {
  DEFAULT_CHAT_MODEL_ID,
  getChatModelDefinition,
} from '@training-ia/contracts';
import type { BotBehaviorProps } from '@/domain/enterprise/entities/value-objects/bot-behavior';

export class InvalidBotGenerationConfigError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export function validateChatGenerationConfig(
  config: Pick<BotBehaviorProps, 'model' | 'temperature' | 'maxTokens'>,
): InvalidBotGenerationConfigError | null {
  const model = config.model ?? DEFAULT_CHAT_MODEL_ID;
  const definition = getChatModelDefinition(model);

  if (!definition || definition.purpose !== 'chat') {
    return new InvalidBotGenerationConfigError(
      `model deve ser um dos modelos de chat permitidos.`,
    );
  }

  if (config.temperature !== null && !definition.supportsTemperature) {
    return new InvalidBotGenerationConfigError(
      `O modelo ${model} não suporta temperature.`,
    );
  }

  if (config.maxTokens !== null && !definition.supportsMaxTokens) {
    return new InvalidBotGenerationConfigError(
      `O modelo ${model} não suporta maxTokens.`,
    );
  }

  if (
    definition.maxTokens !== null &&
    config.maxTokens !== null &&
    config.maxTokens > definition.maxTokens
  ) {
    return new InvalidBotGenerationConfigError(
      `maxTokens deve ser no máximo ${definition.maxTokens} para o modelo ${model}.`,
    );
  }

  return null;
}
