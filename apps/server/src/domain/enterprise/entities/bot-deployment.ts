import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { Optional } from '@/core/types/optional';
import { AllowedOriginsList } from './value-objects/allowed-origins-list';

export const botDeploymentStatuses = ['ACTIVE', 'INACTIVE'] as const;
export type BotDeploymentStatus = (typeof botDeploymentStatuses)[number];

export {
  AllowedOriginsList,
  InvalidAllowedOriginsError,
} from './value-objects/allowed-origins-list';

export interface BotDeploymentProps {
  botId: UniqueEntityId;
  publicKey: string;
  status: BotDeploymentStatus;
  allowedOrigins: AllowedOriginsList;
  createdAt: Date;
  updatedAt: Date;
}

export class BotDeployment extends Entity<BotDeploymentProps> {
  get botId() {
    return this.props.botId;
  }

  get publicKey() {
    return this.props.publicKey;
  }

  get status() {
    return this.props.status;
  }

  get allowedOrigins() {
    return this.props.allowedOrigins;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  set status(status: BotDeploymentStatus) {
    this.props.status = status;
    this.touch();
  }

  set allowedOrigins(allowedOrigins: AllowedOriginsList) {
    this.props.allowedOrigins = allowedOrigins;
    this.touch();
  }

  isOriginAllowed(origin: string) {
    return (
      this.props.allowedOrigins.currentItems.length === 0 ||
      this.props.allowedOrigins.currentItems.includes(origin)
    );
  }

  private touch() {
    this.props.updatedAt = new Date();
  }

  static create(
    props: Optional<
      BotDeploymentProps,
      'status' | 'allowedOrigins' | 'createdAt' | 'updatedAt'
    >,
    id?: UniqueEntityId,
  ) {
    return new BotDeployment(
      {
        ...props,
        status: props.status ?? 'ACTIVE',
        allowedOrigins: props.allowedOrigins ?? AllowedOriginsList.create(),
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? props.createdAt ?? new Date(),
      },
      id,
    );
  }
}
