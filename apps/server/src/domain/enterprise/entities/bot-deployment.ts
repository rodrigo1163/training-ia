import { Entity } from '@/core/entities/entity';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { WatchedList } from '@/core/entities/watched-list';
import type { Optional } from '@/core/types/optional';

export const botDeploymentStatuses = ['ACTIVE', 'INACTIVE'] as const;
export type BotDeploymentStatus = (typeof botDeploymentStatuses)[number];

export class InvalidAllowedOriginsError extends Error {
  constructor() {
    super('As origens permitidas devem conter no máximo 20 origens HTTP(S) únicas.');
  }
}

export function normalizeAllowedOrigins(origins: string[]): string[] {
  const normalized = origins.map((origin) => {
    let url: URL;

    try {
      url = new URL(origin);
    } catch {
      throw new InvalidAllowedOriginsError();
    }

    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new InvalidAllowedOriginsError();
    }

    return url.origin;
  });

  const unique = [...new Set(normalized)];

  if (unique.length > 20) {
    throw new InvalidAllowedOriginsError();
  }

  return unique;
}

export class AllowedOriginsList extends WatchedList<string> {
  compareItems(a: string, b: string): boolean {
    return a === b;
  }
}

export interface BotDeploymentProps {
  botId: UniqueEntityId;
  publicKey: string;
  status: BotDeploymentStatus;
  allowedOrigins: string[];
  createdAt: Date;
  updatedAt: Date | null;
}

export class BotDeployment extends Entity<BotDeploymentProps> {
  private readonly allowedOriginsList: AllowedOriginsList;

  private constructor(props: BotDeploymentProps, id?: UniqueEntityId) {
    super(props, id);
    this.allowedOriginsList = new AllowedOriginsList(props.allowedOrigins);
  }

  get botId() { return this.props.botId; }
  get publicKey() { return this.props.publicKey; }
  get status() { return this.props.status; }
  get allowedOrigins() { return [...this.allowedOriginsList.currentItems]; }
  get newAllowedOrigins() { return [...this.allowedOriginsList.getNewItems()]; }
  get removedAllowedOrigins() {
    return [...this.allowedOriginsList.getRemovedItems()];
  }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  set status(status: BotDeploymentStatus) {
    this.props.status = status;
    this.touch();
  }

  set allowedOrigins(origins: string[]) {
    const normalizedOrigins = normalizeAllowedOrigins(origins);
    this.allowedOriginsList.update(normalizedOrigins);
    this.props.allowedOrigins = normalizedOrigins;
    this.touch();
  }

  isOriginAllowed(origin: string) {
    return (
      this.allowedOriginsList.currentItems.length === 0 ||
      this.allowedOriginsList.currentItems.includes(origin)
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
        allowedOrigins: normalizeAllowedOrigins(props.allowedOrigins ?? []),
        createdAt: props.createdAt ?? new Date(),
        updatedAt: props.updatedAt ?? null,
      },
      id,
    );
  }
}
