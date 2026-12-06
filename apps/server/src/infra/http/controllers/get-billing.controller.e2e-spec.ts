import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Get billing (E2E)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /organization/:orgSlug/billing', async () => {
    const auth = await createAuthenticatedTestContext(app);

    const response = await auth.agent
      .get(`/organization/${auth.organization.slug}/billing`)
      .expect(200);

    expect(response.body.billing).toEqual(
      expect.objectContaining({
        effectivePlan: 'free',
        contractedPlan: null,
        canManageBilling: true,
      }),
    );
  });
});
