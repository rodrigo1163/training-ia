import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeDocument } from '../../../../test/factories/make-document';
import { DocumentDetails } from '@/domain/enterprise/entities/value-objects/document-details';
import { DocumentDetailsPresenter } from './document-details-presenter';

describe('DocumentDetailsPresenter', () => {
  it('should expose DOC documents as DOC', () => {
    const document = makeDocument(
      {
        botId: new UniqueEntityId('bot-1'),
        name: 'bot-knowledge.doc',
        contentType: 'application/msword',
      },
      new UniqueEntityId('document-doc'),
    );

    expect(
      DocumentDetailsPresenter.toHTTP(
        DocumentDetails.create({
          documentId: document.id,
          botId: document.botId,
          name: document.name,
          sourceType: document.sourceType,
          storageKey: document.storageKey,
          contentType: document.contentType,
          size: document.size,
          status: document.status,
          markdown: '# Title',
          createdAt: document.createdAt,
          updatedAt: document.updatedAt,
        }),
        '/documents/document-doc/file',
      ),
    ).toMatchObject({
      id: 'document-doc',
      type: 'DOC',
      title: 'bot-knowledge.doc',
      sourceUrl: null,
      downloadUrl: '/documents/document-doc/file',
      markdown: '# Title',
    });
  });

  it('shows the source URL without a download link for websites', () => {
    const document = makeDocument({
      name: 'Example site',
      sourceType: 'WEBSITE',
      sourceUrl: 'https://example.com',
      storageKey: undefined,
      contentType: 'text/html',
    });

    expect(
      DocumentDetailsPresenter.toHTTP(
        DocumentDetails.create({
          documentId: document.id,
          botId: document.botId,
          name: document.name,
          sourceType: document.sourceType,
          sourceUrl: document.sourceUrl,
          storageKey: document.storageKey,
          contentType: document.contentType,
          size: document.size,
          status: document.status,
          markdown: 'Site content',
          createdAt: document.createdAt,
          updatedAt: document.updatedAt,
        }),
        '/documents/website/file',
      ),
    ).toMatchObject({
      type: 'WEBSITE',
      sourceUrl: 'https://example.com',
      downloadUrl: null,
    });
  });
});
