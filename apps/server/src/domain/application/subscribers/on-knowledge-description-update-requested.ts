import { Injectable, Logger } from '@nestjs/common';
import { DomainEvents } from '@/core/events/domain-events';
import type { EventHandler } from '@/core/events/event-handler';
import { KnowledgeDescriptionUpdateRequestedEvent } from '@/domain/enterprise/events/knowledge-description-update-requested-event';
import { BotRepository } from '../repositories/bot-repository';
import { KnowledgeDescriptionPublisher } from '../messaging/knowledge-description-publisher';

@Injectable()
export class OnKnowledgeDescriptionUpdateRequested implements EventHandler {
  private readonly logger = new Logger(
    OnKnowledgeDescriptionUpdateRequested.name,
  );

  constructor(
    private readonly bots: BotRepository,
    private readonly publisher: KnowledgeDescriptionPublisher,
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

    try {
      await this.publisher.publish(botId);
    } catch (error) {
      this.logger.error(
        `Failed to request knowledge description update for bot ${botId}`,
        error,
      );
    }
  }
}
