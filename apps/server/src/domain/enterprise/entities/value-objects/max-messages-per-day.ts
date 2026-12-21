import { ValueObject } from '@/core/entities/value-object';
import {
  InvalidBotSettingsError,
  MAX_BOT_MESSAGE_LIMIT,
} from './errors/bot-message-limit';

interface MaxMessagesPerDayProps {
  value: number;
}

export class MaxMessagesPerDay extends ValueObject<MaxMessagesPerDayProps> {
  get value() {
    return this.props.value;
  }

  get error(): InvalidBotSettingsError | null {
    if (
      Number.isInteger(this.value) &&
      this.value >= 1 &&
      this.value <= MAX_BOT_MESSAGE_LIMIT
    ) {
      return null;
    }

    return new InvalidBotSettingsError(
      `maxMessagesPerDay deve ser um número inteiro entre 1 e ${MAX_BOT_MESSAGE_LIMIT}.`,
    );
  }

  isValid() {
    return this.error === null;
  }

  static create(value: number) {
    return new MaxMessagesPerDay({ value });
  }
}
