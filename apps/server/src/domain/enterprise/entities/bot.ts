import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { Optional } from '@/core/types/optional';
import { Slug } from './value-objects/slug';
import type { BotStyle as BotStyleContract } from '@training-ia/contracts';
import {
  ChatConfig,
  createDefaultChatConfig,
  normalizeChatConfigPatch,
  type ChatConfigProps,
  type ChatConfigPatch,
} from './value-objects/chat-config';
import { BotStyle, type InvalidBotStyleError } from './value-objects/bot-style';

export type BotChatConfigPatch = ChatConfigPatch & { style?: BotStyleContract };

type BotOptionalProps =
  | 'description'
  | 'personality'
  | 'language'
  | 'systemMessage'
  | 'chatConfig'
  | 'style'
  | 'slug'
  | 'documentCount'
  | 'createdAt'
  | 'updatedAt';

export const botPersonalities = [
  'NEUTRAL',
  'PROFESSIONAL',
  'FRIENDLY',
  'CONCISE',
  'DETAILED',
  'EMPATHETIC',
  'PLAYFUL',
  'TECHNICAL',
  'EDUCATIONAL',
] as const;

export type BotPersonality = (typeof botPersonalities)[number];

export interface BotProps {
  orgId: UniqueEntityId;
  name: string;
  description: string | null;
  personality: BotPersonality;
  language: string;
  systemMessage: string | null;
  chatConfig: ChatConfig;
  style: BotStyle;
  slug: Slug;
  documentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export type BotCreateProps =
  Optional<Omit<BotProps, 'chatConfig'>, Exclude<BotOptionalProps, 'chatConfig'>> & {
    chatConfig?: ChatConfig | ChatConfigProps;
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

  get personality() {
    return this.props.personality;
  }

  get language() {
    return this.props.language;
  }

  get systemMessage() {
    return this.props.systemMessage;
  }

  get chatConfig() {
    return this.props.chatConfig;
  }

  get style() {
    return this.props.style;
  }

  get slug() {
    return this.props.slug;
  }

  get documentCount() {
    return this.props.documentCount;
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

  set personality(personality: BotPersonality) {
    this.props.personality = personality;
    this.touch();
  }

  set language(language: string) {
    this.props.language = language;
    this.touch();
  }

  set systemMessage(systemMessage: string | null) {
    this.props.systemMessage = systemMessage;
    this.touch();
  }

  updateChatConfig(patch: ChatConfigPatch) {
    const nextChatConfig = ChatConfig.create({
      ...this.props.chatConfig.toObject(),
      ...normalizeChatConfigPatch(patch),
    });

    const error = nextChatConfig.error;
    if (error) return error;

    this.props.chatConfig = nextChatConfig;
    this.touch();
    return null;
  }

  updateStyle(style: BotStyle): InvalidBotStyleError | null {
    if (!style.isValid()) return style.error;
    this.props.style = style;
    this.touch();
    return null;
  }

  static create(
    props: BotCreateProps,
    id?: UniqueEntityId,
  ) {
    const chatConfig =
      props.chatConfig instanceof ChatConfig
        ? props.chatConfig
        : ChatConfig.create(
            props.chatConfig ?? createDefaultChatConfig().toObject(),
          );
    const chatConfigError = chatConfig.error;
    if (chatConfigError) throw chatConfigError;
    const style = props.style ?? BotStyle.createDefault();
    if (!style.isValid()) throw style.error;

    return new Bot(
      {
        ...props,
        description: props.description ?? null,
        personality: props.personality ?? 'NEUTRAL',
        language: props.language ?? 'pt-BR',
        systemMessage: props.systemMessage ?? null,
        chatConfig,
        style,
        slug: props.slug ?? Slug.create(props.name),
        documentCount: props.documentCount ?? 0,
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? new Date(),
      },
      id,
    );
  }
}
