import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { DomainEvents } from '@/core/events/domain-events';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { Document } from '@/domain/enterprise/entities/document';
import { KnowledgeDescriptionPublisher } from '../messaging/knowledge-description-publisher';
import { OnKnowledgeDescriptionUpdateRequested } from './on-knowledge-description-update-requested';
import { KnowledgeDescriptionStatusPublisher } from '../messaging/knowledge-description-status-publisher';

class FakeKnowledgeDescriptionPublisher extends KnowledgeDescriptionPublisher {
  botIds: string[] = [];
  shouldFail = false;

  async publish(botId: string, _executionId: string): Promise<void> {
    this.botIds.push(botId);
    if (this.shouldFail) throw new Error('queue unavailable');
  }
}

class FakeStatusPublisher extends KnowledgeDescriptionStatusPublisher {
  statuses: string[] = [];
  async publish(input: { status: 'IDLE' | 'PROCESSING' | 'READY' | 'FAILED' }) {
    this.statuses.push(input.status);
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
    const statuses = new FakeStatusPublisher();
    new OnKnowledgeDescriptionUpdateRequested(bots, publisher, statuses);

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
    expect(statuses.statuses).toEqual(['PROCESSING']);
  });

  it('does not publish when automatic updates are disabled', async () => {
    const bot = makeBot(
      { name: 'Knowledge Bot', autoUpdateKnowledgeDescription: false },
      new UniqueEntityId('bot-1'),
    );
    const bots = new InMemoryBotRepository();
    await bots.create(bot);
    const publisher = new FakeKnowledgeDescriptionPublisher();
    new OnKnowledgeDescriptionUpdateRequested(
      bots,
      publisher,
      new FakeStatusPublisher(),
    );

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

  it('marks the generation failed when queue publication fails', async () => {
    const bot = makeBot({ name: 'Knowledge Bot' }, new UniqueEntityId('bot-1'));
    const bots = new InMemoryBotRepository();
    await bots.create(bot);
    const publisher = new FakeKnowledgeDescriptionPublisher();
    publisher.shouldFail = true;
    const statuses = new FakeStatusPublisher();
    new OnKnowledgeDescriptionUpdateRequested(bots, publisher, statuses);
    const document = Document.create(
      { botId: bot.id, name: 'guide.txt', contentType: 'text/plain', size: 10 },
      new UniqueEntityId('document-1'),
    );
    document.requestKnowledgeDescriptionUpdate();
    await DomainEvents.dispatchEventsForAggregate(document.id);

    expect(bot.knowledgeDescriptionStatus).toBe('FAILED');
    expect(statuses.statuses).toEqual(['PROCESSING', 'FAILED']);
  });
});
