import { Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DomainEvents } from '@/core/events/domain-events';
import type { EventHandler } from '@/core/events/event-handler';
import { KnowledgeDescriptionUpdateRequestedEvent } from '@/domain/enterprise/events/knowledge-description-update-requested-event';
import { BotRepository } from '../repositories/bot-repository';
import { KnowledgeDescriptionPublisher } from '../messaging/knowledge-description-publisher';
import { KnowledgeDescriptionStatusPublisher } from '../messaging/knowledge-description-status-publisher';

@Injectable()
export class OnKnowledgeDescriptionUpdateRequested implements EventHandler {
  private readonly logger = new Logger(
    OnKnowledgeDescriptionUpdateRequested.name,
  );

  constructor(
    private readonly bots: BotRepository,
    private readonly publisher: KnowledgeDescriptionPublisher,
    private readonly statusPublisher: KnowledgeDescriptionStatusPublisher,
  ) {
    this.setupSubscriptions();
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.handle.bind(this),
      KnowledgeDescriptionUpdateRequestedEvent.name,
    );
  }

  private async handle(event: unknown): Promise<void> {
    if (!(event instanceof KnowledgeDescriptionUpdateRequestedEvent)) {
      return;
    }

    const botId = event.document.botId.toString();
    const bot = await this.bots.findById(botId);
    if (!bot?.autoUpdateKnowledgeDescription) return;

    const executionId = randomUUID();
    const updatedAt = new Date();
    const started = await this.bots.startKnowledgeDescriptionGeneration(
      botId,
      executionId,
      updatedAt,
    );
    if (!started) return;

    await this.statusPublisher.publish({
      botId,
      status: 'PROCESSING',
      updatedAt,
    });

    try {
      await this.publisher.publish(botId, executionId);
    } catch (error) {
      const updatedAt = new Date();
      const failed = await this.bots.finishKnowledgeDescriptionGeneration({
        botId,
        executionId,
        updatedAt,
        status: 'FAILED',
      });
      if (failed) {
        await this.statusPublisher.publish({
          botId,
          status: 'FAILED',
          updatedAt,
        });
      }
      this.logger.error(
        `Failed to request knowledge description update for bot ${botId}`,
        error,
      );
    }
  }
}
