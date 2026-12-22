import { Test } from '@nestjs/testing';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { DomainEvents } from '@/core/events/domain-events';
import { DocumentProcessingPublisher } from '@/domain/application/messaging/document-processing-publisher';
import { Document } from '@/domain/enterprise/entities/document';
import { OnDocumentProcessingRequested } from '@/domain/application/subscribers/on-document-processing-requested';
import { RabbitMqService } from '@/infra/messaging/rabbitmq/rabbitmq.service';
import { RedisService } from '@/infra/messaging/redis/redis.service';
import { RedisDocumentStatusEventHub } from '@/infra/messaging/redis/redis-document-status-event-hub';
import { RedisKnowledgeDescriptionStatusEventHub } from '@/infra/messaging/redis/redis-knowledge-description-status-event-hub';

describe('EventsModule', () => {
  beforeEach(() => {
    DomainEvents.clearHandlers();
    DomainEvents.clearMarkedAggregates();
    DomainEvents.shouldRun = true;
  });

  afterEach(() => {
    DomainEvents.clearHandlers();
    DomainEvents.clearMarkedAggregates();
  });

  it('wires the document subscriber to the processing publisher', async () => {
    vi.stubEnv('NODE_ENV', 'test');
    vi.stubEnv('DATABASE_URL', 'postgresql://test:test@localhost:5432/test');
    vi.stubEnv('REDIS_URL', 'redis://localhost:6379');
    vi.stubEnv('RABBITMQ_URL', 'amqp://test:test@localhost:5672');
    vi.stubEnv('OPENROUTER_API_KEY', 'test-key');
    vi.stubEnv('CLOUDFLARE_ACCOUNT_ID', 'test-account');
    vi.stubEnv('AWS_BUCKET_NAME', 'test-bucket');
    vi.stubEnv('AWS_ACCESS_KEY_ID', 'test-access-key');
    vi.stubEnv('AWS_SECRET_ACCESS_KEY', 'test-secret');
    vi.stubEnv(
      'BETTER_AUTH_SECRET',
      'a-test-secret-with-at-least-32-characters',
    );
    vi.stubEnv('BETTER_AUTH_URL', 'http://localhost:3000');
    vi.stubEnv('CLIENT_ORIGIN', 'http://localhost:3000');

    const { EventsModule } = await import('./events.module');
    const messages: Array<{
      documentId: string;
      contentVersion: number | null;
    }> = [];
    const moduleRef = await Test.createTestingModule({
      imports: [EventsModule],
    })
      .overrideProvider(DocumentProcessingPublisher)
      .useValue({
        publish: async (message: {
          documentId: string;
          contentVersion: number | null;
        }) => {
          messages.push(message);
        },
      })
      .overrideProvider(RabbitMqService)
      .useValue({})
      .overrideProvider(RedisService)
      .useValue({})
      .overrideProvider(RedisDocumentStatusEventHub)
      .useValue({})
      .overrideProvider(RedisKnowledgeDescriptionStatusEventHub)
      .useValue({})
      .compile();

    await moduleRef.init();
    moduleRef.get(OnDocumentProcessingRequested);

    const document = Document.create(
      {
        botId: new UniqueEntityId('bot-1'),
        name: 'knowledge.txt',
        storageKey: 'documents/knowledge.txt',
        contentType: 'text/plain',
        size: 100,
      },
      new UniqueEntityId('document-1'),
    );
    document.startProcessing();
    await DomainEvents.dispatchEventsForAggregate(document.id);

    expect(messages).toEqual([
      { documentId: 'document-1', contentVersion: null },
    ]);

    await moduleRef.close();
    vi.unstubAllEnvs();
  });
});
