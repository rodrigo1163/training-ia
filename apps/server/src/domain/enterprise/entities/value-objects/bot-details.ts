import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';
import type { BotBehavior } from './bot-behavior';
import type { BotStyle } from './bot-style';
import type { Slug } from './slug';
import type { KnowledgeDescriptionStatus } from '../knowledge-description-status';

export interface BotDetailsProps {
  botId: UniqueEntityId;
  orgId: UniqueEntityId;
  name: string;
  description: string | null;
  autoUpdateKnowledgeDescription: boolean;
  knowledgeDescriptionStatus?: KnowledgeDescriptionStatus;
  knowledgeDescriptionStatusUpdatedAt?: Date;
  avatarUrl: string | null;
  avatarStorageKey: string | null;
  maxMessagesPerDay: number | null;
  maxUserMessagesPerConversation: number | null;
  behavior: BotBehavior;
  style: BotStyle;
  slug: Slug;
  documentCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class BotDetails extends ValueObject<BotDetailsProps> {
  get botId() {
    return this.props.botId;
  }

  get id() {
    return this.props.botId;
  }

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

  get knowledgeDescriptionStatus(): KnowledgeDescriptionStatus {
    return this.props.knowledgeDescriptionStatus ?? 'IDLE';
  }

  get knowledgeDescriptionStatusUpdatedAt(): Date {
    return (
      this.props.knowledgeDescriptionStatusUpdatedAt ?? this.props.createdAt
    );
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

  get behavior() {
    return this.props.behavior;
  }

  get style() {
    return this.props.style;
  }

  get personality() {
    return this.behavior.personality;
  }

  get language() {
    return this.behavior.language;
  }

  get systemMessage() {
    return this.behavior.systemMessage;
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

  static create(props: BotDetailsProps) {
    return new BotDetails(props);
  }
}
