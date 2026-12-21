import type { BotStyle } from '../../enterprise/entities/value-objects/bot-style';

export abstract class BotStyleRepository {
  abstract findById(botId: string): Promise<BotStyle | null>;
  abstract create(botId: string, style: BotStyle): Promise<void>;
  abstract update(botId: string, style: BotStyle): Promise<void>;
}
