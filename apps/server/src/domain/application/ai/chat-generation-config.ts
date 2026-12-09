import {
  DEFAULT_CHAT_MODEL_ID,
  getChatModelDefinition,
} from '@training-ia/contracts';
import {
  InvalidChatConfigError,
  type ChatConfigProps,
} from '@/domain/enterprise/entities/value-objects/chat-config';

export function validateChatGenerationConfig(
  config: Pick<ChatConfigProps, 'model' | 'temperature' | 'maxTokens'>,
): InvalidChatConfigError | null {
  const model = config.model ?? DEFAULT_CHAT_MODEL_ID;
  const definition = getChatModelDefinition(model);

  if (!definition || definition.purpose !== 'chat') {
    return new InvalidChatConfigError(
      `model deve ser um dos modelos de chat permitidos.`,
    );
  }

  if (config.temperature !== null && !definition.supportsTemperature) {
    return new InvalidChatConfigError(
      `O modelo ${model} não suporta temperature.`,
    );
  }

  if (config.maxTokens !== null && !definition.supportsMaxTokens) {
    return new InvalidChatConfigError(
      `O modelo ${model} não suporta maxTokens.`,
    );
  }

  if (
    definition.maxTokens !== null &&
    config.maxTokens !== null &&
    config.maxTokens > definition.maxTokens
  ) {
    return new InvalidChatConfigError(
      `maxTokens deve ser no máximo ${definition.maxTokens} para o modelo ${model}.`,
    );
  }

  return null;
}
