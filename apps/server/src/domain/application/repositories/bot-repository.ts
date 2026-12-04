import type { Bot } from '../../enterprise/entities/bot';

export abstract class BotRepository {
  abstract create(bot: Bot): Promise<void>;
  abstract createWithQuota?(bot: Bot, maxBots: number): Promise<void>;
  abstract update(bot: Bot): Promise<void>;
  abstract findManyByOrgId(orgId: string): Promise<Bot[]>;
  abstract findById(id: string): Promise<Bot | null>;
  abstract findBySlugAndOrgId(
    slug: string,
    orgId: string,
  ): Promise<Bot | null>;
  abstract deleteIfEmpty(bot: Bot): Promise<boolean>;
}
