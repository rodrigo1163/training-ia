import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { DocumentFactory } from '../../../../test/factories/make-document';
import { DocumentContentFactory } from '../../../../test/factories/make-document-content';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';

describe('Get document details (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let documentFactory: DocumentFactory;
  let documentContentFactory: DocumentContentFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, DocumentFactory, DocumentContentFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    documentFactory = moduleRef.get(DocumentFactory);
    documentContentFactory = moduleRef.get(DocumentContentFactory);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/fetch-data/:documentId', async () => {
    const auth = await createAuthenticatedTestContext(app);

    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Knowledge Bot',
    });

    await documentFactory.makePrismaDocument(
      {
        botId: bot.id,
        name: 'bot-knowledge.pdf',
        storageKey: 'test/document-details/bot-knowledge.pdf',
        updatedAt: new Date('2026-10-11T12:00:00.000Z'),
      },
      new UniqueEntityId('document-details-document'),
    );

    await documentContentFactory.makePrismaDocumentContent({
      documentId: new UniqueEntityId('document-details-document'),
      markdown: '## Texto extraído do PDF.',
      processedAt: new Date('2026-10-11T12:00:00.000Z'),
      version: 1,
    });

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/knowledge-bot/fetch-data/document-details-document`,
      )
      .expect(200);

    expect(response.body).toEqual({
      document: {
        id: 'document-details-document',
        type: 'PDF',
        title: 'bot-knowledge.pdf',
        sourceUrl: null,
        downloadUrl: `/organization/${auth.organization.slug}/bots/knowledge-bot/fetch-data/document-details-document/file`,
        status: 'PENDING',
        lastUpdatedAt: '2026-10-11T12:00:00.000Z',
        markdown: '## Texto extraído do PDF.',
      },
    });
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/fetch-data/:documentId for a website', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Website Details Bot',
    });
    const document = await documentFactory.makePrismaDocument({
      botId: bot.id,
      name: 'Example site',
      sourceType: 'WEBSITE',
      sourceUrl: 'https://example.com/docs',
      storageKey: undefined,
      contentType: 'text/html',
    });
    await documentContentFactory.makePrismaDocumentContent({
      documentId: document.id,
      markdown: '# Example site',
      version: 1,
    });

    const response = await auth.agent
      .get(`/organization/${auth.organization.slug}/bots/website-details-bot/fetch-data/${document.id.toString()}`)
      .expect(200);

    expect(response.body.document).toMatchObject({
      type: 'WEBSITE',
      sourceUrl: 'https://example.com/docs',
      downloadUrl: null,
      markdown: '# Example site',
    });
  });
});
