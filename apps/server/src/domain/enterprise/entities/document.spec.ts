import { AggregateRoot } from '@/core/entities/aggregate-root';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { DocumentProcessingRequestedEvent } from '../events/document-processing-requested-event';
import { Document, getSupportedDocumentExtension } from './document';

describe('Document', () => {
  it.each([
    ['knowledge.pdf', '.pdf'],
    ['knowledge.DOC', '.doc'],
    ['knowledge.docx', '.docx'],
    ['knowledge.TXT', '.txt'],
  ])('validates the supported extension of %s', (fileName, extension) => {
    expect(getSupportedDocumentExtension(fileName)).toBe(extension);
  });

  it.each(['knowledge.csv', 'knowledge', 'knowledge.pdf.exe', '.env'])(
    'rejects the unsupported extension of %s',
    (fileName) => {
      expect(getSupportedDocumentExtension(fileName)).toBeNull();
    },
  );

  it('creates a pending document with domain defaults', () => {
    const document = Document.create({
      botId: new UniqueEntityId('bot-1'),
      name: 'knowledge.pdf',
      storageKey: 'documents/knowledge.pdf',
      contentType: 'application/pdf',
      size: 1024,
    });

    expect(document.id).toBeInstanceOf(UniqueEntityId);
    expect(document).toBeInstanceOf(AggregateRoot);
    expect(document.botId.toString()).toBe('bot-1');
    expect(document.status).toBe('PENDING');
    expect(document.createdAt).toBeInstanceOf(Date);
    expect(document.updatedAt).toEqual(document.createdAt);
  });

  it('preserves a provided identity and timestamps', () => {
    const id = new UniqueEntityId('document-1');
    const createdAt = new Date('2026-10-10T12:00:00.000Z');
    const updatedAt = new Date('2026-10-11T12:00:00.000Z');
    const document = Document.create(
      {
        botId: new UniqueEntityId('bot-1'),
        name: 'knowledge.pdf',
        storageKey: 'documents/knowledge.pdf',
        contentType: 'application/pdf',
        size: 1024,
        createdAt,
        updatedAt,
      },
      id,
    );

    expect(document.id).toEqual(id);
    expect(document.createdAt).toEqual(createdAt);
    expect(document.updatedAt).toEqual(updatedAt);
  });

  it('requests processing through a domain event', () => {
    const document = Document.create({
      botId: new UniqueEntityId('bot-1'),
      name: 'knowledge.pdf',
      storageKey: 'documents/knowledge.pdf',
      contentType: 'application/pdf',
      size: 1024,
    });

    document.startProcessing();

    expect(document.status).toBe('PROCESSING');
    expect(document.domainEvents).toHaveLength(1);
    expect(document.domainEvents[0]).toBeInstanceOf(
      DocumentProcessingRequestedEvent,
    );
  });

  it('rejects processing when neither content nor a stored file exists', () => {
    const document = Document.create({
      botId: new UniqueEntityId('bot-1'),
      name: 'https://example.com',
      sourceType: 'WEBSITE',
      sourceUrl: 'https://example.com',
      contentType: 'text/html',
      size: 100,
    });

    expect(() => document.startProcessing()).toThrow(
      'Document requires content or a stored file to process.',
    );
  });
});
