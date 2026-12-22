import type { Bot } from '../../enterprise/entities/bot';
import { BotDetails } from '../../enterprise/entities/value-objects/bot-details';
import { BotBehavior as BotBehaviorValueObject } from '../../enterprise/entities/value-objects/bot-behavior';
import { BotStyle as BotStyleValueObject } from '../../enterprise/entities/value-objects/bot-style';
import { Slug } from '../../enterprise/entities/value-objects/slug';
import type { KnowledgeDescriptionStatus } from '../messaging/contracts/knowledge-description-status';

function createDefaultBotDetails(bot: Bot): BotDetails {
  return BotDetails.create({
    botId: bot.id,
    orgId: bot.orgId,
    name: bot.name,
    description: bot.description,
    autoUpdateKnowledgeDescription: bot.autoUpdateKnowledgeDescription,
    knowledgeDescriptionStatus: bot.knowledgeDescriptionStatus,
    knowledgeDescriptionStatusUpdatedAt:
      bot.knowledgeDescriptionStatusUpdatedAt,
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
  abstract create(bot: Bot): Promise<void>;
  abstract update(bot: Bot): Promise<void>;
  abstract updateKnowledgeDescriptionIfEnabled(
    botId: string,
    description: string | null,
  ): Promise<boolean>;
  abstract startKnowledgeDescriptionGeneration(
    botId: string,
    executionId: string,
    updatedAt: Date,
  ): Promise<boolean>;
  abstract finishKnowledgeDescriptionGeneration(input: {
    botId: string;
    executionId: string;
    updatedAt: Date;
    status: KnowledgeDescriptionStatus;
    description?: string | null;
  }): Promise<boolean>;
  abstract findManyByOrgId(orgId: string): Promise<Bot[]>;
  abstract findById(id: string): Promise<Bot | null>;
  abstract findBySlugAndOrgId(slug: string, orgId: string): Promise<Bot | null>;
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
  abstract delete(bot: Bot): Promise<void>;
}
