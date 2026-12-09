import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { Bot } from '@/domain/enterprise/entities/bot';
import { BotStyle } from '@/domain/enterprise/entities/value-objects/bot-style';
import {
  CHAT_COLOR_FIELDS,
  type BotStyle as BotStyleContract,
  type ChatColorPalette,
} from '@training-ia/contracts';
import type { ChatConfig } from '@/domain/enterprise/entities/value-objects/chat-config';
import { Slug } from '@/domain/enterprise/entities/value-objects/slug';
import type {
  Bot as PrismaBot,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

type PrismaBotWithDocumentCount = PrismaBot & {
  _count: {
    documents: number;
  };
};

export class PrismaBotMapper {
  static toDomain(raw: PrismaBotWithDocumentCount): Bot {
    return Bot.create(
      {
        orgId: new UniqueEntityId(raw.organizationId),
        name: raw.name,
        description: raw.description,
        personality: raw.personality,
        language: raw.language,
        systemMessage: raw.systemMessage,
        chatConfig: {
          avatarUrl: raw.avatarUrl,
          avatarStorageKey: raw.avatarStorageKey,
          inputPlaceholder: raw.inputPlaceholder,
          submitButtonText: raw.submitButtonText,
          showMessageTimestamps: raw.showMessageTimestamps,
          starterQuestions: raw.starterQuestions,
          generateStarterQuestionsAfterResponse:
            raw.generateStarterQuestionsAfterResponse,
          initialMessage: raw.initialMessage,
          headerStatusText: raw.headerStatusText,
          chatBackgroundColor: raw.chatBackgroundColor,
          headerFooterBackgroundColor: raw.headerFooterBackgroundColor,
          footerBackgroundColor: raw.footerBackgroundColor,
          inputBackgroundColor: raw.inputBackgroundColor,
          inputTextColor: raw.inputTextColor,
          starterQuestionsTextColor: raw.starterQuestionsTextColor,
          assistantMessageBackgroundColor: raw.assistantMessageBackgroundColor,
          userMessageBackgroundColor: raw.userMessageBackgroundColor,
          chatWidth: raw.chatWidth,
          chatHeight: raw.chatHeight,
          chatRadius: raw.chatRadius,
          messageRadius: raw.messageRadius,
          chatShadow: raw.chatShadow as ChatConfig['chatShadow'],
          floatingPosition:
            raw.floatingPosition as ChatConfig['floatingPosition'],
          model: raw.model,
          temperature: raw.temperature,
          maxTokens: raw.maxTokens,
          maxMessagesPerDay: raw.maxMessagesPerDay,
          maxUserMessagesPerConversation: raw.maxUserMessagesPerConversation,
        },
        style: styleFromPersistence(raw.style),
        slug: Slug.create(raw.slug),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
        documentCount: raw._count.documents,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrisma(bot: Bot): Prisma.BotUncheckedCreateInput {
    return {
      id: bot.id.toString(),
      organizationId: bot.orgId.toString(),
      name: bot.name,
      description: bot.description,
      personality: bot.personality,
      language: bot.language,
      systemMessage: bot.systemMessage,
      style: bot.style.toContract(),
      avatarUrl: bot.chatConfig.avatarUrl,
      avatarStorageKey: bot.chatConfig.avatarStorageKey,
      inputPlaceholder: bot.chatConfig.inputPlaceholder,
      submitButtonText: bot.chatConfig.submitButtonText,
      showMessageTimestamps: bot.chatConfig.showMessageTimestamps,
      starterQuestions: bot.chatConfig.starterQuestions,
      generateStarterQuestionsAfterResponse:
        bot.chatConfig.generateStarterQuestionsAfterResponse,
      initialMessage: bot.chatConfig.initialMessage,
      headerStatusText: bot.chatConfig.headerStatusText,
      chatBackgroundColor: bot.chatConfig.chatBackgroundColor,
      headerFooterBackgroundColor: bot.chatConfig.headerFooterBackgroundColor,
      footerBackgroundColor: bot.chatConfig.footerBackgroundColor,
      inputBackgroundColor: bot.chatConfig.inputBackgroundColor,
      inputTextColor: bot.chatConfig.inputTextColor,
      starterQuestionsTextColor: bot.chatConfig.starterQuestionsTextColor,
      assistantMessageBackgroundColor:
        bot.chatConfig.assistantMessageBackgroundColor,
      userMessageBackgroundColor: bot.chatConfig.userMessageBackgroundColor,
      chatWidth: bot.chatConfig.chatWidth,
      chatHeight: bot.chatConfig.chatHeight,
      chatRadius: bot.chatConfig.chatRadius,
      messageRadius: bot.chatConfig.messageRadius,
      chatShadow: bot.chatConfig.chatShadow,
      floatingPosition: bot.chatConfig.floatingPosition,
      model: bot.chatConfig.model,
      temperature: bot.chatConfig.temperature,
      maxTokens: bot.chatConfig.maxTokens,
      maxMessagesPerDay: bot.chatConfig.maxMessagesPerDay,
      maxUserMessagesPerConversation:
        bot.chatConfig.maxUserMessagesPerConversation,
      slug: bot.slug.value,
      createdAt: bot.createdAt,
      updatedAt: bot.updatedAt ?? undefined,
    };
  }

  static toPrismaUpdate(bot: Bot): Prisma.BotUncheckedUpdateInput {
    return {
      name: bot.name,
      description: bot.description,
      personality: bot.personality,
      language: bot.language,
      systemMessage: bot.systemMessage,
      style: bot.style.toContract(),
      avatarUrl: bot.chatConfig.avatarUrl,
      avatarStorageKey: bot.chatConfig.avatarStorageKey,
      inputPlaceholder: bot.chatConfig.inputPlaceholder,
      submitButtonText: bot.chatConfig.submitButtonText,
      showMessageTimestamps: bot.chatConfig.showMessageTimestamps,
      starterQuestions: bot.chatConfig.starterQuestions,
      generateStarterQuestionsAfterResponse:
        bot.chatConfig.generateStarterQuestionsAfterResponse,
      initialMessage: bot.chatConfig.initialMessage,
      headerStatusText: bot.chatConfig.headerStatusText,
      chatBackgroundColor: bot.chatConfig.chatBackgroundColor,
      headerFooterBackgroundColor: bot.chatConfig.headerFooterBackgroundColor,
      footerBackgroundColor: bot.chatConfig.footerBackgroundColor,
      inputBackgroundColor: bot.chatConfig.inputBackgroundColor,
      inputTextColor: bot.chatConfig.inputTextColor,
      starterQuestionsTextColor: bot.chatConfig.starterQuestionsTextColor,
      assistantMessageBackgroundColor:
        bot.chatConfig.assistantMessageBackgroundColor,
      userMessageBackgroundColor: bot.chatConfig.userMessageBackgroundColor,
      chatWidth: bot.chatConfig.chatWidth,
      chatHeight: bot.chatConfig.chatHeight,
      chatRadius: bot.chatConfig.chatRadius,
      messageRadius: bot.chatConfig.messageRadius,
      chatShadow: bot.chatConfig.chatShadow,
      floatingPosition: bot.chatConfig.floatingPosition,
      model: bot.chatConfig.model,
      temperature: bot.chatConfig.temperature,
      maxTokens: bot.chatConfig.maxTokens,
      maxMessagesPerDay: bot.chatConfig.maxMessagesPerDay,
      maxUserMessagesPerConversation:
        bot.chatConfig.maxUserMessagesPerConversation,
      updatedAt: bot.updatedAt ?? undefined,
    };
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nullableString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

function nullableNumber(value: unknown): number | null {
  return typeof value === 'number' ? value : null;
}

function normalizePalette(value: unknown): ChatColorPalette {
  const palette = BotStyle.createDefault().colors.light;
  if (!isRecord(value)) return palette;

  for (const field of CHAT_COLOR_FIELDS) {
    palette[field] = nullableString(value[field]);
  }

  return palette;
}

function normalizeBotStyle(value: unknown): BotStyleContract {
  const source = isRecord(value) ? value : {};
  const colors = isRecord(source.colors) ? source.colors : {};

  return {
    colors: {
      light: normalizePalette(colors.light),
      dark: normalizePalette(colors.dark),
    },
    avatarUrl: nullableString(source.avatarUrl),
    launcherSize: nullableNumber(source.launcherSize),
    launcherIcon:
      typeof source.launcherIcon === 'string'
        ? source.launcherIcon as BotStyleContract['launcherIcon']
        : null,
    chatBorderWidth: nullableNumber(source.chatBorderWidth),
    chatFontFamily:
      typeof source.chatFontFamily === 'string'
        ? source.chatFontFamily as BotStyleContract['chatFontFamily']
        : null,
    chatMessageFontSize:
      typeof source.chatMessageFontSize === 'string'
        ? source.chatMessageFontSize as BotStyleContract['chatMessageFontSize']
        : null,
    chatWidth: nullableNumber(source.chatWidth),
    chatHeight: nullableNumber(source.chatHeight),
    chatRadius: nullableNumber(source.chatRadius),
    messageRadius: nullableNumber(source.messageRadius),
    chatShadow:
      typeof source.chatShadow === 'string'
        ? source.chatShadow as BotStyleContract['chatShadow']
        : null,
    floatingPosition:
      typeof source.floatingPosition === 'string'
        ? source.floatingPosition as BotStyleContract['floatingPosition']
        : null,
  };
}

function styleFromPersistence(value: unknown): BotStyle {
  const style = BotStyle.create(normalizeBotStyle(value));
  if (!style.isValid()) throw style.error;
  return style;
}
