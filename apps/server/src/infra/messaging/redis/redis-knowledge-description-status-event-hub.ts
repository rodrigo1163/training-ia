import {
  Injectable,
  Logger,
  type OnApplicationShutdown,
  type OnModuleInit,
} from '@nestjs/common';
import { KnowledgeDescriptionStatusEventHub } from '@/domain/application/messaging/knowledge-description-status-events';
import type { KnowledgeDescriptionStatusListener } from '@/domain/application/messaging/knowledge-description-status-events';
import {
  KNOWLEDGE_DESCRIPTION_STATUS_CHANNEL,
  knowledgeDescriptionStatusEventSchema,
  type KnowledgeDescriptionStatusEvent,
} from '@/domain/application/messaging/contracts/knowledge-description-status';
import { RedisService } from './redis.service';

@Injectable()
export class RedisKnowledgeDescriptionStatusEventHub
  extends KnowledgeDescriptionStatusEventHub
  implements OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(
    RedisKnowledgeDescriptionStatusEventHub.name,
  );
  private readonly listenersByBotId = new Map<
    string,
    Set<KnowledgeDescriptionStatusListener>
  >();

  constructor(private readonly redis: RedisService) {
    super();
  }

  async onModuleInit(): Promise<void> {
    await this.redis.subscriber.subscribe(KNOWLEDGE_DESCRIPTION_STATUS_CHANNEL);
    this.redis.subscriber.on('message', this.handleMessage);
  }

  subscribe(
    botId: string,
    listener: KnowledgeDescriptionStatusListener,
  ): () => void {
    const listeners =
      this.listenersByBotId.get(botId) ??
      new Set<KnowledgeDescriptionStatusListener>();
    listeners.add(listener);
    this.listenersByBotId.set(botId, listeners);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) this.listenersByBotId.delete(botId);
    };
  }

  async onApplicationShutdown(): Promise<void> {
    this.redis.subscriber.off('message', this.handleMessage);
    this.listenersByBotId.clear();
  }

  private readonly handleMessage = (channel: string, payload: string): void => {
    if (channel !== KNOWLEDGE_DESCRIPTION_STATUS_CHANNEL) return;
    let value: unknown;
    try {
      value = JSON.parse(payload) as unknown;
    } catch {
      value = null;
    }
    const parsed = knowledgeDescriptionStatusEventSchema.safeParse(value);
    if (!parsed.success) {
      this.logger.warn(
        'Discarding an invalid knowledge description status event',
      );
      return;
    }
    for (const listener of this.listenersByBotId.get(parsed.data.botId) ?? []) {
      listener(parsed.data as KnowledgeDescriptionStatusEvent);
    }
  };
}
