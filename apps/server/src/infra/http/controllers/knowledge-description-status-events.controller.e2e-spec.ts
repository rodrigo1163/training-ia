import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotRepository } from '@/domain/application/repositories/bot-repository';

describe('Knowledge description status events (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let bots: BotRepository;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();
    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    bots = moduleRef.get(BotRepository);
    await app.init();
  });

  afterAll(async () => app.close());

  test('[GET] /organization/:orgSlug/bots/:botSlug/knowledge-description/events sends persisted snapshot', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Knowledge Status Bot',
    });
    const updatedAt = new Date();
    await bots.startKnowledgeDescriptionGeneration(
      bot.id.toString(),
      'a8179a1d-2114-471f-b8e9-33a782275151',
      updatedAt,
    );

    let stream = '';
    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const request = auth.agent
        .get(
          `/organization/${auth.organization.slug}/bots/knowledge-status-bot/knowledge-description/events`,
        )
        .buffer(false)
        .set('Accept', 'text/event-stream');
      request.on('response', (response) => {
        response.setEncoding('utf8');
        response.on('data', (chunk: string) => {
          stream += chunk;
          if (stream.includes('event: connected')) {
            settled = true;
            request.abort();
            resolve();
          }
        });
        response.on('error', (error: Error) => {
          if (!settled) reject(error);
        });
      });
      request.on('error', (error: Error) => {
        if (!settled) reject(error);
      });
      request.end();
    });

    expect(stream).toContain('event: connected');
    expect(stream).toContain(`"botId":"${bot.id.toString()}"`);
    expect(stream).toContain('"status":"PROCESSING"');
    expect(stream).toContain(`"updatedAt":"${updatedAt.toISOString()}"`);
  });
});
