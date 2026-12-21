import type { BotBehavior } from '../../enterprise/entities/value-objects/bot-behavior';

export abstract class BotBehaviorRepository {
  abstract findById(botId: string): Promise<BotBehavior | null>;
  abstract create(botId: string, behavior: BotBehavior): Promise<void>;
  abstract update(botId: string, behavior: BotBehavior): Promise<void>;
}
