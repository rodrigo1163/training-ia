import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { Optional } from '@/core/types/optional';
import { Slug } from './value-objects/slug';
import { MaxMessagesPerDay } from './value-objects/max-messages-per-day';
import { MaxUserMessagesPerConversation } from './value-objects/max-user-messages-per-conversation';
import { InvalidBotSettingsError } from './value-objects/errors/bot-message-limit';

export {
  InvalidBotSettingsError,
  MAX_BOT_MESSAGE_LIMIT,
} from './value-objects/errors/bot-message-limit';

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
  avatarUrl: string | null;
  avatarStorageKey: string | null;
  maxMessagesPerDay: MaxMessagesPerDay | null;
  maxUserMessagesPerConversation: MaxUserMessagesPerConversation | null;
  slug: Slug;
  createdAt: Date;
  updatedAt: Date;
}

export type BotCreateProps = Optional<
  Omit<BotProps, 'maxMessagesPerDay' | 'maxUserMessagesPerConversation'>,
  | 'description'
  | 'avatarUrl'
  | 'avatarStorageKey'
  | 'slug'
  | 'createdAt'
  | 'updatedAt'
> & {
  maxMessagesPerDay?: MaxMessagesPerDay | number | null;
  maxUserMessagesPerConversation?:
    MaxUserMessagesPerConversation | number | null;
};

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

  get avatarUrl() {
    return this.props.avatarUrl;
  }

  get avatarStorageKey() {
    return this.props.avatarStorageKey;
  }

  get maxMessagesPerDay() {
    return this.props.maxMessagesPerDay;
  }

  get maxUserMessagesPerConversation() {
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

  updateAvatar(avatarUrl: string | null, avatarStorageKey: string | null) {
    this.props.avatarUrl = avatarUrl;
    this.props.avatarStorageKey = avatarStorageKey;
    this.touch();
  }

  updateLimits(input: {
    maxMessagesPerDay?: number | null;
    maxUserMessagesPerConversation?: number | null;
  }): InvalidBotSettingsError | null {
    const maxMessagesPerDay =
      input.maxMessagesPerDay === undefined
        ? this.props.maxMessagesPerDay
        : input.maxMessagesPerDay === null
          ? null
          : MaxMessagesPerDay.create(input.maxMessagesPerDay);
    const maxUserMessagesPerConversation =
      input.maxUserMessagesPerConversation === undefined
        ? this.props.maxUserMessagesPerConversation
        : input.maxUserMessagesPerConversation === null
          ? null
          : MaxUserMessagesPerConversation.create(
              input.maxUserMessagesPerConversation,
            );

    const error =
      maxMessagesPerDay?.error ?? maxUserMessagesPerConversation?.error;

    if (error) return error;

    this.props.maxMessagesPerDay = maxMessagesPerDay;
    this.props.maxUserMessagesPerConversation = maxUserMessagesPerConversation;
    this.touch();
    return null;
  }

  static create(props: BotCreateProps, id?: UniqueEntityId) {
    return new Bot(
      {
        ...props,
        description: props.description ?? null,
        avatarUrl: props.avatarUrl ?? null,
        avatarStorageKey: props.avatarStorageKey ?? null,
        maxMessagesPerDay:
          props.maxMessagesPerDay instanceof MaxMessagesPerDay
            ? props.maxMessagesPerDay
            : props.maxMessagesPerDay === undefined ||
                props.maxMessagesPerDay === null
              ? null
              : MaxMessagesPerDay.create(props.maxMessagesPerDay),
        maxUserMessagesPerConversation:
          props.maxUserMessagesPerConversation instanceof
          MaxUserMessagesPerConversation
            ? props.maxUserMessagesPerConversation
            : props.maxUserMessagesPerConversation === undefined ||
                props.maxUserMessagesPerConversation === null
              ? null
              : MaxUserMessagesPerConversation.create(
                  props.maxUserMessagesPerConversation,
                ),
        slug: props.slug ?? Slug.create(props.name),
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? new Date(),
      },
      id,
    );
  }
}
