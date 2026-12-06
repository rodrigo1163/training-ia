import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '@/infra/app.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { GeneratedStarterQuestionRepository } from '@/domain/application/repositories/generated-starter-question-repository';
import { BotFactory } from '../../../../../test/factories/make-bot';
import { OrganizationFactory } from '../../../../../test/factories/make-organization';

describe('PrismaGeneratedStarterQuestionRepository (E2E)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let botFactory: BotFactory;
  let organizationFactory: OrganizationFactory;
  let questions: GeneratedStarterQuestionRepository;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule, DatabaseModule],
      providers: [BotFactory, OrganizationFactory],
    }).compile();

    app = moduleRef.createNestApplication();
    prisma = moduleRef.get(PrismaService);
    botFactory = moduleRef.get(BotFactory);
    organizationFactory = moduleRef.get(OrganizationFactory);
    questions = moduleRef.get(GeneratedStarterQuestionRepository);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('persists generated questions and enforces normalized uniqueness per bot', async () => {
    const organization = await organizationFactory.makePrismaOrganization({
      name: 'Generated Starter Question E2E Organization',
    });
    const bot = await botFactory.makePrismaBot({
      orgId: organization.id,
    });
    const first = await questions.create({
      botId: bot.id.toString(),
      idempotencyKey: 'idempotency-1',
      originalText: 'Qual é o prazo?',
      normalizedText: 'qual é o prazo?',
    });
    const duplicate = await questions.create({
      botId: bot.id.toString(),
      idempotencyKey: 'idempotency-2',
      originalText: ' QUAL   É O PRAZO? ',
      normalizedText: 'qual é o prazo?',
    });
    const sameRequest = await questions.create({
      botId: bot.id.toString(),
      idempotencyKey: 'idempotency-1',
      originalText: 'Outra pergunta?',
      normalizedText: 'outra pergunta?',
    });

    expect(first).not.toBeNull();
    expect(duplicate).toBeNull();
    expect(sameRequest?.id.toString()).toBe(first?.id.toString());
    await expect(
      prisma.botGeneratedStarterQuestion.count({
        where: { botId: bot.id.toString() },
      }),
    ).resolves.toBe(1);
    await expect(
      questions.findByBotId(bot.id.toString()),
    ).resolves.toHaveLength(1);
  });

  it('keeps questions isolated by bot', async () => {
    const organization = await organizationFactory.makePrismaOrganization({
      name: 'Generated Starter Question E2E Organization',
    });
    const firstBot = await botFactory.makePrismaBot({
      orgId: organization.id,
    });
    const secondBot = await botFactory.makePrismaBot({
      orgId: organization.id,
    });
    const normalizedText = 'qual é o prazo?';

    const firstQuestion = await questions.create({
      botId: firstBot.id.toString(),
      idempotencyKey: 'same-key',
      originalText: 'Qual é o prazo?',
      normalizedText,
    });
    const secondBotQuestion = await questions.create({
      botId: secondBot.id.toString(),
      idempotencyKey: 'same-key',
      originalText: 'Qual é o prazo?',
      normalizedText,
    });

    expect(secondBotQuestion).not.toBeNull();
    expect(secondBotQuestion?.id.toString()).not.toBe(
      firstQuestion?.id.toString(),
    );
  });
});
