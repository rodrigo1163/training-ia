import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { DomainEvents } from '@/core/events/domain-events';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { Document } from '@/domain/enterprise/entities/document';
import { KnowledgeDescriptionPublisher } from '../messaging/knowledge-description-publisher';
import { OnKnowledgeDescriptionUpdateRequested } from './on-knowledge-description-update-requested';

class FakeKnowledgeDescriptionPublisher extends KnowledgeDescriptionPublisher {
  botIds: string[] = [];

  async publish(botId: string): Promise<void> {
    this.botIds.push(botId);
  }
}

describe('OnKnowledgeDescriptionUpdateRequested', () => {
  beforeEach(() => {
    DomainEvents.clearHandlers();
    DomainEvents.clearMarkedAggregates();
    DomainEvents.shouldRun = true;
  });

  afterEach(() => {
    DomainEvents.clearHandlers();
    DomainEvents.clearMarkedAggregates();
  });

  it('publishes an update request when automatic updates are enabled', async () => {
    const bot = makeBot(
      { name: 'Knowledge Bot', autoUpdateKnowledgeDescription: true },
      new UniqueEntityId('bot-1'),
    );
    const bots = new InMemoryBotRepository();
    await bots.create(bot);
    const publisher = new FakeKnowledgeDescriptionPublisher();
    new OnKnowledgeDescriptionUpdateRequested(bots, publisher);

    const document = Document.create(
      {
        botId: bot.id,
        name: 'guide.txt',
        contentType: 'text/plain',
        size: 10,
      },
      new UniqueEntityId('document-1'),
    );
    document.requestKnowledgeDescriptionUpdate();
    await DomainEvents.dispatchEventsForAggregate(document.id);

    expect(publisher.botIds).toEqual(['bot-1']);
  });

  it('does not publish when automatic updates are disabled', async () => {
    const bot = makeBot(
      { name: 'Knowledge Bot', autoUpdateKnowledgeDescription: false },
      new UniqueEntityId('bot-1'),
    );
    const bots = new InMemoryBotRepository();
    await bots.create(bot);
    const publisher = new FakeKnowledgeDescriptionPublisher();
    new OnKnowledgeDescriptionUpdateRequested(bots, publisher);

    const document = Document.create(
      {
        botId: bot.id,
        name: 'guide.txt',
        contentType: 'text/plain',
        size: 10,
      },
      new UniqueEntityId('document-1'),
    );
    document.requestKnowledgeDescriptionUpdate();
    await DomainEvents.dispatchEventsForAggregate(document.id);

    expect(publisher.botIds).toEqual([]);
  });
});
