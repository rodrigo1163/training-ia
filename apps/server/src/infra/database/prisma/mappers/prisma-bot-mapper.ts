import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { Bot } from '@/domain/enterprise/entities/bot';
import { BotDetails } from '@/domain/enterprise/entities/value-objects/bot-details';
import { Slug } from '@/domain/enterprise/entities/value-objects/slug';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';
import { PrismaBotBehaviorMapper } from './prisma-bot-behavior-mapper';
import { PrismaBotStyleMapper } from './prisma-bot-style-mapper';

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
  static toKnowledgeDescriptionUpdate(
    description: string | null,
  ): Prisma.BotUpdateManyMutationInput {
    return { description };
  }

  static toDomain(raw: BotRow): Bot {
    return Bot.create(
      {
        orgId: new UniqueEntityId(raw.organizationId),
        name: raw.name,
        description: raw.description,
        autoUpdateKnowledgeDescription: raw.autoUpdateKnowledgeDescription,
        knowledgeDescriptionStatus: raw.knowledgeDescriptionStatus,
        knowledgeDescriptionStatusUpdatedAt:
          raw.knowledgeDescriptionStatusUpdatedAt,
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

  static toDetails(raw: BotWithDetails): BotDetails {
    const bot = PrismaBotMapper.toDomain(raw);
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
      behavior: PrismaBotBehaviorMapper.toDomain(raw.behavior),
      style: PrismaBotStyleMapper.toDomain(raw.style),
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
      autoUpdateKnowledgeDescription: bot.autoUpdateKnowledgeDescription,
      knowledgeDescriptionStatus: bot.knowledgeDescriptionStatus,
      knowledgeDescriptionStatusUpdatedAt:
        bot.knowledgeDescriptionStatusUpdatedAt,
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
      autoUpdateKnowledgeDescription: bot.autoUpdateKnowledgeDescription,
      avatarUrl: bot.avatarUrl,
      avatarStorageKey: bot.avatarStorageKey,
      maxMessagesPerDay: bot.maxMessagesPerDay,
      maxUserMessagesPerConversation: bot.maxUserMessagesPerConversation,
      updatedAt: bot.updatedAt,
    };
  }
}
