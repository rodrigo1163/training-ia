import type { Bot } from '../../enterprise/entities/bot';
import { BotDetails } from '../../enterprise/entities/value-objects/bot-details';
import type { BotBehavior } from '../../enterprise/entities/value-objects/bot-behavior';
import type { BotStyle } from '../../enterprise/entities/value-objects/bot-style';
import { BotBehavior as BotBehaviorValueObject } from '../../enterprise/entities/value-objects/bot-behavior';
import { BotStyle as BotStyleValueObject } from '../../enterprise/entities/value-objects/bot-style';
import { Slug } from '../../enterprise/entities/value-objects/slug';

function createDefaultBotDetails(bot: Bot): BotDetails {
  return BotDetails.create({
    botId: bot.id,
    orgId: bot.orgId,
    name: bot.name,
    description: bot.description,
    avatarUrl: bot.avatarUrl,
    avatarStorageKey: bot.avatarStorageKey,
    maxMessagesPerDay: bot.maxMessagesPerDay,
    maxUserMessagesPerConversation: bot.maxUserMessagesPerConversation,
    behavior: BotBehaviorValueObject.createDefault(),
    style: BotStyleValueObject.createDefault(),
    slug: Slug.create(bot.slug.value),
    documentCount: 0,
    createdAt: bot.createdAt,
    updatedAt: bot.updatedAt,
  });
}

export abstract class BotRepository {
  abstract create(bot: Bot, behavior?: BotBehavior): Promise<void>;
  abstract update(bot: Bot): Promise<void>;
  abstract findManyByOrgId(orgId: string): Promise<Bot[]>;
  abstract findById(id: string): Promise<Bot | null>;
  abstract findBySlugAndOrgId(
    slug: string,
    orgId: string,
  ): Promise<Bot | null>;
  async findDetailsById(id: string): Promise<BotDetails | null> {
    const bot = await this.findById(id);
    return bot ? createDefaultBotDetails(bot) : null;
  }
  async findManyDetailsByOrgId(orgId: string): Promise<BotDetails[]> {
    const bots = await this.findManyByOrgId(orgId);
    return bots.map((bot) => createDefaultBotDetails(bot));
  }
  async findDetailsByBotSlugAndOrgId(
    slug: string,
    orgId: string,
  ): Promise<BotDetails | null> {
    const bot = await this.findBySlugAndOrgId(slug, orgId);
    return bot ? createDefaultBotDetails(bot) : null;
  }
  abstract updateStyle(botId: string, style: BotStyle): Promise<void>;
  abstract updateBehavior(botId: string, behavior: BotBehavior): Promise<void>;
  abstract delete(bot: Bot): Promise<void>;

}
