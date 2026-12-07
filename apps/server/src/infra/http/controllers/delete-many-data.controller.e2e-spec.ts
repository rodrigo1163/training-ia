import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { EnvService } from '@/infra/env/env.service';
import { BotFactory } from '../../../../test/factories/make-bot';
import { OrganizationBillingFactory } from '../../../../test/factories/make-organization-billing';
import {
  createAuthenticatedTestContext,
  type AuthenticatedTestContext,
} from '../../../../test/e2e/helpers/auth';
import { R2TestStorage } from '../../../../test/e2e/helpers/r2-test-storage';
import {
  uploadPdfFixture,
  type UploadedPdfFixture,
} from '../../../../test/e2e/helpers/upload-pdf';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';

describe('Delete many data (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let billingFactory: OrganizationBillingFactory;
  let prisma: PrismaService;
  let storage: R2TestStorage;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, OrganizationBillingFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    billingFactory = moduleRef.get(OrganizationBillingFactory);
    prisma = moduleRef.get(PrismaService);
    storage = new R2TestStorage(moduleRef.get(EnvService));

    await app.init();
  });

  afterAll(async () => {
    await storage.cleanup();
    await app.close();
  });

  async function uploadPdf(
    auth: AuthenticatedTestContext,
  ): Promise<UploadedPdfFixture> {
    return uploadPdfFixture({
      agent: auth.agent,
      botSlug: 'delete-many-data-bot',
      orgSlug: auth.organization.slug,
      prisma,
      storage,
    });
  }

  test('[DELETE] /organization/:orgSlug/bots/:botSlug/fetch-data', async () => {
    const auth = await createAuthenticatedTestContext(app);

    await billingFactory.makePrismaOrganizationBilling({
      organizationId: new UniqueEntityId(auth.organization.id),
    });

    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Delete Many Data Bot',
    });

    const [firstUpload, secondUpload] = await Promise.all([
      uploadPdf(auth),
      uploadPdf(auth),
    ]);

    await auth.agent
      .delete(
        `/organization/${auth.organization.slug}/bots/delete-many-data-bot/fetch-data`,
      )
      .send({
        documentIds: [firstUpload.documentId, secondUpload.documentId],
      })
      .expect(204);

    const documentsOnDatabase = await prisma.document.findMany({
      where: { id: { in: [firstUpload.documentId, secondUpload.documentId] } },
    });
    const [firstFileExistsOnStorage, secondFileExistsOnStorage] =
      await Promise.all([
        storage.exists(firstUpload.storageKey),
        storage.exists(secondUpload.storageKey),
      ]);

    expect(documentsOnDatabase).toHaveLength(0);
    expect(firstFileExistsOnStorage).toBe(false);
    expect(secondFileExistsOnStorage).toBe(false);
  });
});
