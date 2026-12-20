import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { Bot } from '@/domain/enterprise/entities/bot';
import { BotBehavior, type BotPersonality } from '@/domain/enterprise/entities/value-objects/bot-behavior';
import { BotStyle } from '@/domain/enterprise/entities/value-objects/bot-style';
import { BotDetails } from '@/domain/enterprise/entities/value-objects/bot-details';
import { Slug } from '@/domain/enterprise/entities/value-objects/slug';
import type { BotStyle as BotStyleContract, ChatColorPalette } from '@training-ia/contracts';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';

const paletteFields = [
  'chatBackgroundColor',
  'headerFooterBackgroundColor',
  'footerBackgroundColor',
  'inputBackgroundColor',
  'inputTextColor',
  'starterQuestionsTextColor',
  'assistantMessageBackgroundColor',
  'assistantMessageTextColor',
  'userMessageBackgroundColor',
  'userMessageTextColor',
  'launcherBackgroundColor',
  'chatBorderColor',
] as const;

type BotRow = Prisma.BotGetPayload<{}>;
type BotWithDetails = Prisma.BotGetPayload<{
  include: {
    style: { include: { palettes: true } };
    behavior: true;
    _count: { select: { documents: true } };
  };
}>;

export type BotPersistenceDetails = BotWithDetails;

export class PrismaBotMapper {
  static toDomain(raw: BotRow): Bot {
    return Bot.create(
      {
        orgId: new UniqueEntityId(raw.organizationId),
        name: raw.name,
        description: raw.description,
        avatarUrl: raw.avatarUrl,
        avatarStorageKey: raw.avatarStorageKey,
        maxMessagesPerDay: raw.maxMessagesPerDay,
        maxUserMessagesPerConversation: raw.maxUserMessagesPerConversation,
        slug: Slug.create(raw.slug),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toStyle(raw: BotWithDetails): BotStyle {
    const styleRow = raw.style;
    const defaultStyle = BotStyle.createDefault();
    const palette = (theme: 'LIGHT' | 'DARK'): ChatColorPalette => {
      const row = styleRow?.palettes.find((item) => item.theme === theme);
      const fallback = defaultStyle.colors[theme === 'LIGHT' ? 'light' : 'dark'];
      if (!row) return fallback;

      return Object.fromEntries(
        paletteFields.map((field) => [field, row[field]]),
      ) as ChatColorPalette;
    };

    return BotStyle.create({
      colors: { light: palette('LIGHT'), dark: palette('DARK') },
      launcherSize: styleRow?.launcherSize ?? null,
      launcherIcon: (styleRow?.launcherIcon as BotStyleContract['launcherIcon']) ?? null,
      chatBorderWidth: styleRow?.chatBorderWidth ?? null,
      chatFontFamily: (styleRow?.chatFontFamily as BotStyleContract['chatFontFamily']) ?? null,
      chatMessageFontSize: (styleRow?.chatMessageFontSize as BotStyleContract['chatMessageFontSize']) ?? null,
      chatWidth: styleRow?.chatWidth ?? null,
      chatHeight: styleRow?.chatHeight ?? null,
      chatRadius: styleRow?.chatRadius ?? null,
      messageRadius: styleRow?.messageRadius ?? null,
      chatShadow: (styleRow?.chatShadow as BotStyleContract['chatShadow']) ?? null,
      floatingPosition: (styleRow?.floatingPosition as BotStyleContract['floatingPosition']) ?? null,
      inputPlaceholder: styleRow?.inputPlaceholder ?? null,
      submitButtonText: styleRow?.submitButtonText ?? null,
      showMessageTimestamps: styleRow?.showMessageTimestamps ?? false,
      starterQuestions: styleRow?.starterQuestions ?? [],
      initialMessage: styleRow?.initialMessage ?? null,
      headerStatusText: styleRow?.headerStatusText ?? null,
    });
  }

  static toBehavior(raw: BotWithDetails): BotBehavior {
    return BotBehavior.create({
      personality: (raw.behavior?.personality ?? 'NEUTRAL') as BotPersonality,
      language: raw.behavior?.language ?? 'pt-BR',
      systemMessage: raw.behavior?.systemMessage ?? null,
      generateStarterQuestionsAfterResponse:
        raw.behavior?.generateStarterQuestionsAfterResponse ?? false,
      model: raw.behavior?.model ?? null,
      temperature: raw.behavior?.temperature ?? null,
      maxTokens: raw.behavior?.maxTokens ?? null,
    });
  }

  static toDetails(raw: BotWithDetails): BotDetails {
    const bot = this.toDomain(raw);
    return BotDetails.create({
      botId: bot.id,
      orgId: bot.orgId,
      name: bot.name,
      description: bot.description,
      avatarUrl: bot.avatarUrl,
      avatarStorageKey: bot.avatarStorageKey,
      maxMessagesPerDay: bot.maxMessagesPerDay,
      maxUserMessagesPerConversation: bot.maxUserMessagesPerConversation,
      behavior: this.toBehavior(raw),
      style: this.toStyle(raw),
      slug: bot.slug,
      documentCount: raw._count.documents,
      createdAt: bot.createdAt,
      updatedAt: bot.updatedAt,
    });
  }

  static toPrisma(bot: Bot): Prisma.BotUncheckedCreateInput {
    return {
      id: bot.id.toString(),
      organizationId: bot.orgId.toString(),
      name: bot.name,
      description: bot.description,
      avatarUrl: bot.avatarUrl,
      avatarStorageKey: bot.avatarStorageKey,
      maxMessagesPerDay: bot.maxMessagesPerDay,
      maxUserMessagesPerConversation: bot.maxUserMessagesPerConversation,
      slug: bot.slug.value,
      createdAt: bot.createdAt,
      updatedAt: bot.updatedAt,
    };
  }

  static toPrismaUpdate(bot: Bot): Prisma.BotUncheckedUpdateInput {
    return {
      name: bot.name,
      description: bot.description,
      avatarUrl: bot.avatarUrl,
      avatarStorageKey: bot.avatarStorageKey,
      maxMessagesPerDay: bot.maxMessagesPerDay,
      maxUserMessagesPerConversation: bot.maxUserMessagesPerConversation,
      updatedAt: bot.updatedAt,
    };
  }

  static styleToPrisma(
    botId: string,
    style: BotStyle,
  ): Prisma.BotStyleUncheckedCreateInput {
    return {
      botId,
      inputPlaceholder: style.inputPlaceholder,
      submitButtonText: style.submitButtonText,
      showMessageTimestamps: style.showMessageTimestamps,
      starterQuestions: style.starterQuestions,
      initialMessage: style.initialMessage,
      headerStatusText: style.headerStatusText,
      launcherSize: style.launcherSize,
      launcherIcon: style.launcherIcon,
      chatBorderWidth: style.chatBorderWidth,
      chatFontFamily: style.chatFontFamily,
      chatMessageFontSize: style.chatMessageFontSize,
      chatWidth: style.chatWidth,
      chatHeight: style.chatHeight,
      chatRadius: style.chatRadius,
      messageRadius: style.messageRadius,
      chatShadow: style.chatShadow,
      floatingPosition: style.floatingPosition,
    };
  }

  static behaviorToPrisma(
    botId: string,
    behavior: BotBehavior,
  ): Prisma.BotBehaviorUncheckedCreateInput {
    return {
      botId,
      personality: behavior.personality,
      language: behavior.language,
      systemMessage: behavior.systemMessage,
      generateStarterQuestionsAfterResponse:
        behavior.generateStarterQuestionsAfterResponse,
      model: behavior.model,
      temperature: behavior.temperature,
      maxTokens: behavior.maxTokens,
    };
  }

  static palettesToPrisma(
    botId: string,
    style: BotStyle,
  ): Prisma.BotColorPaletteUncheckedCreateInput[] {
    return (['light', 'dark'] as const).map((theme) => ({
      botId,
      theme: theme.toUpperCase() as 'LIGHT' | 'DARK',
      ...style.colors[theme],
    }));
  }
}
