import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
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

const docContentType = 'application/msword';
const docFileName = 'document.doc';

describe('Upload DOC bot (E2E)', () => {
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

  test('[POST] /organization/:orgSlug/bots/:botSlug/upload-doc-bot', async () => {
    const auth = await createAuthenticatedTestContext(app);
    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Upload DOC Bot',
    });

    const body = await readFile(
      resolve(process.cwd(), 'test/e2e/fixtures', docFileName),
    );
    const response = await auth.agent
      .post(
        `/organization/${auth.organization.slug}/bots/upload-doc-bot/upload-doc-bot`,
      )
      .attach('file', body, {
        filename: docFileName,
        contentType: docContentType,
      })
      .expect(201);

    expect(response.body).toEqual({ documentId: expect.any(String) });

    const documentId = response.body.documentId as string;
    const document = await prisma.document.findUniqueOrThrow({
      where: { id: documentId },
    });
    const storedObject = await storage.get(document.storageKey);

    expect(document.name).toBe(docFileName);
    expect(document.storageKey).toMatch(/\.doc$/);
    expect(document.contentType).toBe(docContentType);
    expect(document.status).toBe('PROCESSING');
    expect(storedObject.body).toEqual(body);
    expect(storedObject.contentType).toBe(docContentType);

    storage.track(document.storageKey);
  });
});
