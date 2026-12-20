import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Get bot behavior (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[GET] /organization/:orgSlug/bots/:botSlug/behavior', async () => {
    const auth = await createAuthenticatedTestContext(app);
    await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Behavior Bot',
      behavior: {
        personality: 'PROFESSIONAL',
        language: 'en-US',
        systemMessage: 'Answer clearly.',
      },
    });

    const response = await auth.agent
      .get(`/organization/${auth.organization.slug}/bots/behavior-bot/behavior`)
      .expect(200);

    expect(response.body).toEqual({
      behavior: expect.objectContaining({
        personality: 'PROFESSIONAL',
        language: 'en-US',
        systemMessage: 'Answer clearly.',
      }),
    });
  });
});
