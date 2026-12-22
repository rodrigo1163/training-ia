import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { Optional } from '@/core/types/optional';
import { Slug } from './value-objects/slug';
import type { KnowledgeDescriptionStatus } from './knowledge-description-status';

export const MAX_BOT_MESSAGE_LIMIT = 1_000_000;

export { botPersonalities } from './value-objects/bot-behavior';
export type { BotPersonality } from './value-objects/bot-behavior';

export function isAvatarStorageKey(value: string): boolean {
  return /^chat-avatars\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/.test(
    value,
  );
}

export interface BotProps {
  orgId: UniqueEntityId;
  name: string;
  description: string | null;
  autoUpdateKnowledgeDescription: boolean;
  knowledgeDescriptionStatus: KnowledgeDescriptionStatus;
  knowledgeDescriptionStatusUpdatedAt: Date;
  avatarUrl: string | null;
  avatarStorageKey: string | null;
  maxMessagesPerDay: number | null;
  maxUserMessagesPerConversation: number | null;
  slug: Slug;
  createdAt: Date;
  updatedAt: Date;
}

export type BotCreateProps = Optional<
  BotProps,
  | 'description'
  | 'autoUpdateKnowledgeDescription'
  | 'knowledgeDescriptionStatus'
  | 'knowledgeDescriptionStatusUpdatedAt'
  | 'avatarUrl'
  | 'avatarStorageKey'
  | 'maxMessagesPerDay'
  | 'maxUserMessagesPerConversation'
  | 'slug'
  | 'createdAt'
  | 'updatedAt'
>;

export class Bot extends Entity<BotProps> {
  get orgId() {
    return this.props.orgId;
  }

  get name() {
    return this.props.name;
  }

  get description() {
    return this.props.description;
  }

  get autoUpdateKnowledgeDescription() {
    return this.props.autoUpdateKnowledgeDescription;
  }

  get knowledgeDescriptionStatus() {
    return this.props.knowledgeDescriptionStatus;
  }

  get knowledgeDescriptionStatusUpdatedAt() {
    return this.props.knowledgeDescriptionStatusUpdatedAt;
  }

  setKnowledgeDescriptionStatus(
    status: KnowledgeDescriptionStatus,
    updatedAt: Date,
  ) {
    this.props.knowledgeDescriptionStatus = status;
    this.props.knowledgeDescriptionStatusUpdatedAt = updatedAt;
  }

  get avatarUrl() {
    return this.props.avatarUrl;
  }

  get avatarStorageKey() {
    return this.props.avatarStorageKey;
  }

  get maxMessagesPerDay(): number | null {
    return this.props.maxMessagesPerDay;
  }

  get maxUserMessagesPerConversation(): number | null {
    return this.props.maxUserMessagesPerConversation;
  }

  get slug() {
    return this.props.slug;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  private touch() {
    this.props.updatedAt = new Date();
  }

  set name(name: string) {
    this.props.name = name;
    this.touch();
  }

  set description(description: string | null) {
    this.props.description = description;
    this.touch();
  }

  set autoUpdateKnowledgeDescription(value: boolean) {
    this.props.autoUpdateKnowledgeDescription = value;
    this.touch();
  }

  set avatarUrl(avatarUrl: string | null) {
    this.props.avatarUrl = avatarUrl;
    this.touch();
  }

  set avatarStorageKey(avatarStorageKey: string | null) {
    this.props.avatarStorageKey = avatarStorageKey;
    this.touch();
  }

  set maxMessagesPerDay(maxMessagesPerDay: number | null) {
    this.props.maxMessagesPerDay = maxMessagesPerDay;
    this.touch();
  }

  set maxUserMessagesPerConversation(
    maxUserMessagesPerConversation: number | null,
  ) {
    this.props.maxUserMessagesPerConversation = maxUserMessagesPerConversation;
    this.touch();
  }

  static create(props: BotCreateProps, id?: UniqueEntityId) {
    return new Bot(
      {
        ...props,
        description: props.description ?? null,
        autoUpdateKnowledgeDescription:
          props.autoUpdateKnowledgeDescription ?? true,
        knowledgeDescriptionStatus: props.knowledgeDescriptionStatus ?? 'IDLE',
        knowledgeDescriptionStatusUpdatedAt:
          props.knowledgeDescriptionStatusUpdatedAt ?? new Date(),
        avatarUrl: props.avatarUrl ?? null,
        avatarStorageKey: props.avatarStorageKey ?? null,
        maxMessagesPerDay: props.maxMessagesPerDay ?? null,
        maxUserMessagesPerConversation:
          props.maxUserMessagesPerConversation ?? null,
        slug: props.slug ?? Slug.create(props.name),
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? new Date(),
      },
      id,
    );
  }
}
