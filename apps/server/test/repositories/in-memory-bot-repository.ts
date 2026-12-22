import type { BotRepository } from '../../src/domain/application/repositories/bot-repository';
import type { BotBehaviorRepository } from '../../src/domain/application/repositories/bot-behavior-repository';
import type { BotColorPaletteRepository } from '../../src/domain/application/repositories/bot-color-palette-repository';
import type { BotStyleRepository } from '../../src/domain/application/repositories/bot-style-repository';
import type { Bot } from '../../src/domain/enterprise/entities/bot';
import { BotBehavior } from '../../src/domain/enterprise/entities/value-objects/bot-behavior';
import { BotColorPalette } from '../../src/domain/enterprise/entities/value-objects/bot-color-palette';
import { BotDetails } from '../../src/domain/enterprise/entities/value-objects/bot-details';
import { BotStyle } from '../../src/domain/enterprise/entities/value-objects/bot-style';
import type { ChatTheme } from '@training-ia/contracts';

export class InMemoryBotRepository implements BotRepository {
  public items: Bot[] = [];
  private readonly knowledgeDescriptionExecutionIds = new Map<string, string>();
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
      autoUpdateKnowledgeDescription: bot.autoUpdateKnowledgeDescription,
      knowledgeDescriptionStatus: bot.knowledgeDescriptionStatus,
      knowledgeDescriptionStatusUpdatedAt:
        bot.knowledgeDescriptionStatusUpdatedAt,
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

  async create(bot: Bot): Promise<void> {
    this.items.push(bot);
    this.styles.set(bot.id.toString(), BotStyle.createDefault());
    this.behaviors.set(bot.id.toString(), BotBehavior.createDefault());
  }

  saveStyle(botId: string, style: BotStyle): void {
    this.styles.set(botId, style);
  }

  saveBehavior(botId: string, behavior: BotBehavior): void {
    this.behaviors.set(botId, behavior);
  }

  findStyle(botId: string): BotStyle | null {
    return this.styles.get(botId) ?? null;
  }

  findBehavior(botId: string): BotBehavior | null {
    return this.behaviors.get(botId) ?? null;
  }

  findPalette(botId: string, theme: ChatTheme): BotColorPalette | null {
    const style = this.styles.get(botId);
    return style ? BotColorPalette.create(style.colors[theme]) : null;
  }

  savePalette(botId: string, theme: ChatTheme, palette: BotColorPalette): void {
    const current = this.getStyle(botId);
    this.styles.set(
      botId,
      BotStyle.create({
        ...current.toContract(),
        colors: { ...current.colors, [theme]: palette.toContract() },
        inputPlaceholder: current.inputPlaceholder,
        submitButtonText: current.submitButtonText,
        showMessageTimestamps: current.showMessageTimestamps,
        starterQuestions: current.starterQuestions,
        initialMessage: current.initialMessage,
        headerStatusText: current.headerStatusText,
      }),
    );
  }

  async update(bot: Bot): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(bot.id));
    if (index >= 0) this.items[index] = bot;
  }

  async updateKnowledgeDescriptionIfEnabled(
    botId: string,
    description: string | null,
  ): Promise<boolean> {
    const bot = await this.findById(botId);
    if (!bot?.autoUpdateKnowledgeDescription) return false;
    bot.description = description;
    return true;
  }

  async startKnowledgeDescriptionGeneration(
    botId: string,
    executionId: string,
    updatedAt: Date,
  ): Promise<boolean> {
    const bot = await this.findById(botId);
    if (!bot?.autoUpdateKnowledgeDescription) return false;
    bot.setKnowledgeDescriptionStatus('PROCESSING', updatedAt);
    this.knowledgeDescriptionExecutionIds.set(botId, executionId);
    return true;
  }

  async finishKnowledgeDescriptionGeneration(input: {
    botId: string;
    executionId: string;
    updatedAt: Date;
    status: import('../../src/domain/application/messaging/contracts/knowledge-description-status').KnowledgeDescriptionStatus;
    description?: string | null;
  }): Promise<boolean> {
    const bot = await this.findById(input.botId);
    if (
      !bot ||
      bot.knowledgeDescriptionStatus !== 'PROCESSING' ||
      this.knowledgeDescriptionExecutionIds.get(input.botId) !==
        input.executionId
    )
      return false;
    if (input.status === 'READY' && !bot.autoUpdateKnowledgeDescription)
      return false;
    if (input.status === 'READY') bot.description = input.description ?? null;
    bot.setKnowledgeDescriptionStatus(input.status, input.updatedAt);
    this.knowledgeDescriptionExecutionIds.delete(input.botId);
    return true;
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
    return (await this.findManyByOrgId(orgId)).map((bot) =>
      this.toDetails(bot),
    );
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

export class InMemoryBotStyleRepository implements BotStyleRepository {
  constructor(private readonly bots: InMemoryBotRepository) {}

  async findById(botId: string): Promise<BotStyle | null> {
    return this.bots.findStyle(botId);
  }

  async create(botId: string, style: BotStyle): Promise<void> {
    this.bots.saveStyle(botId, style);
  }

  async update(botId: string, style: BotStyle): Promise<void> {
    this.bots.saveStyle(botId, style);
  }
}

export class InMemoryBotBehaviorRepository implements BotBehaviorRepository {
  constructor(private readonly bots: InMemoryBotRepository) {}

  async findById(botId: string): Promise<BotBehavior | null> {
    return this.bots.findBehavior(botId);
  }

  async create(botId: string, behavior: BotBehavior): Promise<void> {
    this.bots.saveBehavior(botId, behavior);
  }

  async update(botId: string, behavior: BotBehavior): Promise<void> {
    this.bots.saveBehavior(botId, behavior);
  }
}

export class InMemoryBotColorPaletteRepository implements BotColorPaletteRepository {
  constructor(private readonly bots: InMemoryBotRepository) {}

  async findById(
    botId: string,
    theme: ChatTheme,
  ): Promise<BotColorPalette | null> {
    return this.bots.findPalette(botId, theme);
  }

  async create(
    botId: string,
    theme: ChatTheme,
    palette: BotColorPalette,
  ): Promise<void> {
    this.bots.savePalette(botId, theme, palette);
  }

  async update(
    botId: string,
    theme: ChatTheme,
    palette: BotColorPalette,
  ): Promise<void> {
    this.bots.savePalette(botId, theme, palette);
  }
}
