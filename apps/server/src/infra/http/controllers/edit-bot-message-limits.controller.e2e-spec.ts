import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotFactory } from '../../../../test/factories/make-bot';
import { createAuthenticatedTestContext } from '../../../../test/e2e/helpers/auth';

describe('Edit bot message limits (E2E)', () => {
  let app: INestApplication;
  let botFactory: BotFactory;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    botFactory = moduleRef.get(BotFactory);
    prisma = moduleRef.get(PrismaService);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  test('[PATCH] /settings/max-messages-per-day updates only the daily limit', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Daily Limit Bot',
      maxMessagesPerDay: 50,
      maxUserMessagesPerConversation: 10,
    });

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/settings/max-messages-per-day`,
      )
      .send({ value: 100 })
      .expect(204);

    const botOnDatabase = await prisma.bot.findUnique({
      where: { id: bot.id.toString() },
    });

    expect(botOnDatabase).toMatchObject({
      maxMessagesPerDay: 100,
      maxUserMessagesPerConversation: 10,
    });
  });

  test('[PATCH] /settings/max-user-messages-per-conversation updates only the conversation limit', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Conversation Limit Bot',
      maxMessagesPerDay: 100,
      maxUserMessagesPerConversation: 10,
    });

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/settings/max-user-messages-per-conversation`,
      )
      .send({ value: 20 })
      .expect(204);

    const botOnDatabase = await prisma.bot.findUnique({
      where: { id: bot.id.toString() },
    });

    expect(botOnDatabase).toMatchObject({
      maxMessagesPerDay: 100,
      maxUserMessagesPerConversation: 20,
    });
  });

  test('accepts null to remove a message limit', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Unlimited Bot',
      maxMessagesPerDay: 100,
    });

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/settings/max-messages-per-day`,
      )
      .send({ value: null })
      .expect(204);

    const botOnDatabase = await prisma.bot.findUnique({
      where: { id: bot.id.toString() },
    });

    expect(botOnDatabase?.maxMessagesPerDay).toBeNull();
  });

  test('rejects an invalid message limit payload', async () => {
    const auth = await createAuthenticatedTestContext(app);
    const bot = await botFactory.makePrismaBot({
      orgId: new UniqueEntityId(auth.organization.id),
      name: 'Invalid Limit Bot',
    });

    await auth.agent
      .patch(
        `/organization/${auth.organization.slug}/bots/${bot.slug.value}/settings/max-messages-per-day`,
      )
      .send({ value: 0 })
      .expect(400);
  });
});
