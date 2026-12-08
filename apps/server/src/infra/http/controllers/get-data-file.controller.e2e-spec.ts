import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { EnvService } from '@/infra/env/env.service';
import { BotFactory } from '../../../../test/factories/make-bot';
import { DocumentFactory } from '../../../../test/factories/make-document';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';
import { R2TestStorage } from '../../../../test/e2e/helpers/r2-test-storage';
import { uploadPdfFixture } from '../../../../test/e2e/helpers/upload-pdf';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';

describe('Get data file (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let documentFactory: DocumentFactory;
  let prisma: PrismaService;
  let storage: R2TestStorage;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, DocumentFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    documentFactory = moduleRef.get(DocumentFactory);
    prisma = moduleRef.get(PrismaService);
    storage = new R2TestStorage(moduleRef.get(EnvService));

    await app.init();
  });

  afterAll(async () => {
    await storage.cleanup();
    await app.close();
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/fetch-data/:documentId/file', async () => {
    const auth = await createAuthenticatedTestContext(app);
    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Get Data File Bot',
    });

    const upload = await uploadPdfFixture({
      agent: auth.agent,
      botSlug: 'get-data-file-bot',
      orgSlug: auth.organization.slug,
      prisma,
      storage,
    });

    const response = await auth.agent
      .get(
        `/organization/${auth.organization.slug}/bots/get-data-file-bot/fetch-data/${upload.documentId}/file`,
      )
      .expect(200);

    expect(response.headers['content-type']).toMatch(/^application\/pdf/);
    expect(response.headers['content-disposition']).toBe(
      'inline; filename="document.pdf"',
    );
    expect(response.body).toEqual(upload.body);
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/fetch-data/:documentId/file returns 404 without a stored file', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'No File Bot',
    });
    const document = await documentFactory.makePrismaDocument({
      botId: bot.id,
      name: 'https://example.com',
      sourceType: 'WEBSITE',
      sourceUrl: 'https://example.com',
      storageKey: undefined,
      contentType: 'text/html',
    });

    await auth.agent
      .get(`/organization/${auth.organization.slug}/bots/no-file-bot/fetch-data/${document.id.toString()}/file`)
      .expect(404);
  });
});
