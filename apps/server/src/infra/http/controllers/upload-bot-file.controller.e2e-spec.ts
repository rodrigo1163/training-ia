import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { EnvService } from '@/infra/env/env.service';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';
import { R2TestStorage } from '../../../../test/e2e/helpers/r2-test-storage';
import { readPdfFixture } from '../../../../test/e2e/helpers/upload-pdf';

describe('Upload bot file (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let prisma: PrismaService;
  let storage: R2TestStorage;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    prisma = moduleRef.get(PrismaService);
    storage = new R2TestStorage(moduleRef.get(EnvService));

    await app.init();
  });

  afterAll(async () => {
    await storage.cleanup();
    await app.close();
  });

  test('[POST] /organization/:orgSlug/bots/:botSlug/upload-file', async () => {
    const auth = await createAuthenticatedTestContext(app);
    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Upload File Bot',
    });

    const body = await readPdfFixture();
    const response = await auth.agent
      .post(
        `/organization/${auth.organization.slug}/bots/upload-file-bot/upload-file`,
      )
      .attach('file', body, {
        filename: 'document.pdf',
        contentType: 'application/pdf',
      })
      .expect(201);

    expect(response.body).toEqual({ documentId: expect.any(String) });

    const document = await prisma.document.findUniqueOrThrow({
      where: { id: response.body.documentId },
    });
    if (!document.storageKey) throw new Error('Uploaded PDF has no storage key.');
    const storedObject = await storage.get(document.storageKey);

    expect(document).toMatchObject({
      name: 'document.pdf',
      contentType: 'application/pdf',
      size: body.length,
      status: 'PROCESSING',
    });
    expect(storedObject.body).toEqual(body);
    expect(storedObject.contentType).toBe('application/pdf');

    storage.track(document.storageKey);
  });

  test('[POST] /organization/:orgSlug/bots/:botSlug/upload-file stores TXT without R2', async () => {
    const auth = await createAuthenticatedTestContext(app);
    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Text Content Bot',
    });

    const response = await auth.agent
      .post(`/organization/${auth.organization.slug}/bots/text-content-bot/upload-file`)
      .attach('file', Buffer.from('Useful text for RAG.'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      })
      .expect(201);

    const documentId = response.body.documentId as string;
    const document = await prisma.document.findUniqueOrThrow({ where: { id: documentId } });
    const content = await prisma.documentContent.findUniqueOrThrow({ where: { documentId } });

    expect(document).toMatchObject({
      sourceType: 'TEXT',
      sourceUrl: null,
      storageKey: null,
      contentType: 'text/plain',
    });
    expect(content).toMatchObject({
      markdown: 'Useful text for RAG.',
      version: 1,
    });
  });
});
