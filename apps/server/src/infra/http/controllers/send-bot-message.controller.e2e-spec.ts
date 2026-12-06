import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { BotFactory } from '../../../../test/factories/make-bot';
import { BotDeploymentFactory } from '../../../../test/factories/make-bot-deployment';
import { OrganizationFactory } from '../../../../test/factories/make-organization';

describe('Send bot message (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let organizationFactory: OrganizationFactory;
  let botDeploymentFactory: BotDeploymentFactory;

  const origin = 'https://e2e.example.com';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, BotDeploymentFactory, OrganizationFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    organizationFactory = moduleRef.get(OrganizationFactory);
    botDeploymentFactory = moduleRef.get(BotDeploymentFactory);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[POST] /public/chat/:deploymentKey/messages', async () => {
    const organization = await organizationFactory.makePrismaOrganization({
      name: 'E2E Organization',
    });
    const bot = await botFactory.makePrismaBot({
      orgId: organization.id,
      name: 'E2E Support Bot',
    });
    const deployment = await botDeploymentFactory.makePrismaBotDeployment({
      botId: bot.id,
      publicKey: `e2e-deployment-${bot.id.toString()}`,
      allowedOrigins: [origin],
    });

    const response = await request(app.getHttpServer())
      .post(`/public/chat/${deployment.publicKey}/messages`)
      .set('Origin', origin)
      .send({
        clientMessageId: randomUUID(),
        content: 'OlÃ¡, vocÃª pode responder esta mensagem de teste?',
      })
      .expect(200);

    expect(response.headers['content-type']).toContain('text/event-stream');
    expect(response.text).toContain('event: metadata');
    expect(response.text).toContain('event: delta');
    expect(response.text).toContain('event: completed');
  }, 30_000);
});
