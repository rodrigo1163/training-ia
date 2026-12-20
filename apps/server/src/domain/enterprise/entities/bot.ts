import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { Optional } from '@/core/types/optional';
import { Slug } from './value-objects/slug';

export { botPersonalities } from './value-objects/bot-behavior';
export type { BotPersonality } from './value-objects/bot-behavior';

export const MAX_BOT_MESSAGE_LIMIT = 1_000_000;

export class InvalidBotSettingsError extends Error {
  constructor(message: string) {
    super(message);
  }
}

export function isAvatarStorageKey(value: string): boolean {
  return /^chat-avatars\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/.test(value);
}

export interface BotProps {
  orgId: UniqueEntityId;
  name: string;
  description: string | null;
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
    for (const [field, value] of [
      ['maxMessagesPerDay', input.maxMessagesPerDay],
      ['maxUserMessagesPerConversation', input.maxUserMessagesPerConversation],
    ] as const) {
      if (
        value !== undefined &&
        value !== null &&
        (!Number.isInteger(value) || value < 1 || value > MAX_BOT_MESSAGE_LIMIT)
      ) {
        return new InvalidBotSettingsError(
          `${field} deve ser um número inteiro entre 1 e ${MAX_BOT_MESSAGE_LIMIT}.`,
        );
      }
    }

    if (input.maxMessagesPerDay !== undefined) {
      this.props.maxMessagesPerDay = input.maxMessagesPerDay;
    }
    if (input.maxUserMessagesPerConversation !== undefined) {
      this.props.maxUserMessagesPerConversation =
        input.maxUserMessagesPerConversation;
    }
    this.touch();
    return null;
  }

  static create(
    props: BotCreateProps,
    id?: UniqueEntityId,
  ) {
    return new Bot(
      {
        ...props,
        description: props.description ?? null,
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
