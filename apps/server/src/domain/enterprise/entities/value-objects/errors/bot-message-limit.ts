export const MAX_BOT_MESSAGE_LIMIT = 1_000_000;

export class InvalidBotSettingsError extends Error {
  constructor(message: string) {
    super(message);
  }
}
