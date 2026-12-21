import type { UniqueEntityId } from '@/core/entities/unique-entity-id';

export interface BotAnalyticsRequest {
  orgId: UniqueEntityId;
  botSlug: string;
  from: string;
  to: string;
  timezone: string;
}
