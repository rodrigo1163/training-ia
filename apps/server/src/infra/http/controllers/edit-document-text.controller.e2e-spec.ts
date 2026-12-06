import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { BotFactory } from '../../../../test/factories/make-bot';
import { DocumentFactory } from '../../../../test/factories/make-document';
import { DocumentContentFactory } from '../../../../test/factories/make-document-content';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';

describe('Edit document text (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let documentFactory: DocumentFactory;
  let documentContentFactory: DocumentContentFactory;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, DocumentFactory, DocumentContentFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    documentFactory = moduleRef.get(DocumentFactory);
    documentContentFactory = moduleRef.get(DocumentContentFactory);
    prisma = moduleRef.get(PrismaService);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  async function createDocument(botId: UniqueEntityId) {
    const document = await documentFactory.makePrismaDocument({
      botId,
      name: 'editable-document.pdf',
      status: 'READY',
      textHash: 'old-hash',
    });

    await documentContentFactory.makePrismaDocumentContent({
      documentId: new UniqueEntityId(document.id.toString()),
      processedAt: new Date('2026-10-11T12:00:00.000Z'),
      markdown: 'Texto antigo.',
      version: 1,
    });

    return document;
  }

  test('[PATCH] /organization/:orgSlug/bots/:botSlug/data/:documentId', async () => {
    const auth = await createAuthenticatedTestContext(app);

    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Edit Document Text Bot',
    });
    const document = await createDocument(bot.id);

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/edit-document-text-bot/data/${document.id}`,
      )
      .send({
        markdown: '## Texto atualizado.',
      })
      .expect(204);

    const updatedDocument = await prisma.document.findUnique({
      where: { id: document.id.toString() },
    });
    const updatedContent = await prisma.documentContent.findUnique({
      where: { documentId: document.id.toString() },
    });

    expect(updatedDocument?.status).toBe('PROCESSING');
    expect(updatedDocument?.textHash).not.toBe('old-hash');
    expect(updatedContent).toMatchObject({
      markdown: '## Texto atualizado.',
      version: 2,
    });
  });
});
