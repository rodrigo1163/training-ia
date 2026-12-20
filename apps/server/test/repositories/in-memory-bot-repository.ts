import type { BotRepository } from '../../src/domain/application/repositories/bot-repository';
import type { Bot } from '../../src/domain/enterprise/entities/bot';
import { BotBehavior } from '../../src/domain/enterprise/entities/value-objects/bot-behavior';
import { BotDetails } from '../../src/domain/enterprise/entities/value-objects/bot-details';
import { BotStyle } from '../../src/domain/enterprise/entities/value-objects/bot-style';

export class InMemoryBotRepository implements BotRepository {
  public items: Bot[] = [];
  private readonly styles = new Map<string, BotStyle>();
  private readonly behaviors = new Map<string, BotBehavior>();
  private readonly documentCounts = new Map<string, number>();

  setDocumentCount(botId: string, count: number) {
    this.documentCounts.set(botId, count);
  }

  private getStyle(botId: string) {
    return this.styles.get(botId) ?? BotStyle.createDefault();
  }

  private getBehavior(botId: string) {
    return this.behaviors.get(botId) ?? BotBehavior.createDefault();
  }

  private toDetails(bot: Bot): BotDetails {
    return BotDetails.create({
      botId: bot.id,
      orgId: bot.orgId,
      name: bot.name,
      description: bot.description,
      avatarUrl: bot.avatarUrl,
      avatarStorageKey: bot.avatarStorageKey,
      maxMessagesPerDay: bot.maxMessagesPerDay,
      maxUserMessagesPerConversation: bot.maxUserMessagesPerConversation,
      behavior: this.getBehavior(bot.id.toString()),
      style: this.getStyle(bot.id.toString()),
      slug: bot.slug,
      documentCount: this.documentCounts.get(bot.id.toString()) ?? 0,
      createdAt: bot.createdAt,
      updatedAt: bot.updatedAt,
    });
  }

  async create(
    bot: Bot,
    behavior = BotBehavior.createDefault(),
  ): Promise<void> {
    this.items.push(bot);
    this.styles.set(bot.id.toString(), BotStyle.createDefault());
    this.behaviors.set(bot.id.toString(), behavior);
  }

  async update(bot: Bot): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(bot.id));
    if (index >= 0) this.items[index] = bot;
  }

  async updateStyle(botId: string, style: BotStyle): Promise<void> {
    this.styles.set(botId, style);
  }

  async updateBehavior(botId: string, behavior: BotBehavior): Promise<void> {
    this.behaviors.set(botId, behavior);
  }

  async findManyByOrgId(orgId: string): Promise<Bot[]> {
    return this.items
      .filter((bot) => bot.orgId.toString() === orgId)
      .sort(
        (a, b) =>
          a.name.localeCompare(b.name) ||
          a.id.toString().localeCompare(b.id.toString()),
      );
  }

  async findManyDetailsByOrgId(orgId: string): Promise<BotDetails[]> {
    return (await this.findManyByOrgId(orgId)).map((bot) => this.toDetails(bot));
  }

  async findById(id: string): Promise<Bot | null> {
    return this.items.find((item) => item.id.toString() === id) ?? null;
  }

  async findDetailsById(id: string): Promise<BotDetails | null> {
    const bot = await this.findById(id);
    return bot ? this.toDetails(bot) : null;
  }

  async findBySlugAndOrgId(slug: string, orgId: string): Promise<Bot | null> {
    return (
      this.items.find(
        (bot) => bot.slug.value === slug && bot.orgId.toString() === orgId,
      ) ?? null
    );
  }

  async findDetailsByBotSlugAndOrgId(
    slug: string,
    orgId: string,
  ): Promise<BotDetails | null> {
    const bot = await this.findBySlugAndOrgId(slug, orgId);
    return bot ? this.toDetails(bot) : null;
  }

  async delete(bot: Bot): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(bot.id));
    if (index < 0) return;
    this.items.splice(index, 1);
    this.styles.delete(bot.id.toString());
    this.behaviors.delete(bot.id.toString());
    this.documentCounts.delete(bot.id.toString());
  }
}
