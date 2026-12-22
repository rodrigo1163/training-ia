import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { makeBot } from '../../../../test/factories/make-bot';
import { InMemoryBotRepository } from '../../../../test/repositories/in-memory-bot-repository';
import { KnowledgeDescriptionGenerator } from '../ai/knowledge-description-generator';
import {
  KnowledgeDescriptionRepository,
  type KnowledgeDescriptionSource,
} from '../repositories/knowledge-description-repository';
import { GenerateKnowledgeDescriptionUseCase } from './generate-knowledge-description';
import { KnowledgeDescriptionStatusPublisher } from '../messaging/knowledge-description-status-publisher';
import { randomUUID } from 'node:crypto';

class FakeStatusPublisher extends KnowledgeDescriptionStatusPublisher {
  events: Array<{ status: string; updatedAt: Date }> = [];
  async publish(input: {
    botId: string;
    status: 'IDLE' | 'PROCESSING' | 'READY' | 'FAILED';
    updatedAt: Date;
  }) {
    this.events.push({ status: input.status, updatedAt: input.updatedAt });
  }
}

class FakeDescriptionRepository extends KnowledgeDescriptionRepository {
  sources: KnowledgeDescriptionSource[] = [
    {
      id: 'source-1',
      name: 'guide.txt',
      version: 1,
      textHash: 'hash-1',
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      markdown: 'Training content.',
    },
  ];
  readCount = 0;
  onRead?: (readCount: number) => void;

  async findReadySources(): Promise<KnowledgeDescriptionSource[]> {
    this.readCount += 1;
    this.onRead?.(this.readCount);
    return this.sources;
  }
}

class FakeDescriptionGenerator extends KnowledgeDescriptionGenerator {
  value = 'Factual summary';
  async generate() {
    return this.value;
  }
}

async function makeSut(autoUpdateKnowledgeDescription = true) {
  const bots = new InMemoryBotRepository();
  const bot = makeBot(
    {
      name: 'Knowledge Bot',
      autoUpdateKnowledgeDescription,
      description: 'Existing description',
    },
    new UniqueEntityId('bot-1'),
  );
  await bots.create(bot);
  const descriptions = new FakeDescriptionRepository();
  const generator = new FakeDescriptionGenerator();
  const statusPublisher = new FakeStatusPublisher();
  const sut = new GenerateKnowledgeDescriptionUseCase(
    bots,
    descriptions,
    generator,
    statusPublisher,
  );

  return { sut, bots, bot, descriptions, generator, statusPublisher };
}

describe('Generate knowledge description', () => {
  it('loads the bot first and saves a description from its ready sources', async () => {
    const { sut, bot, descriptions } = await makeSut();
    await sut.execute('bot-1');
    expect(descriptions.readCount).toBe(2);
    expect(bot.description).toBe('Factual summary');
  });

  it('clears the description when no ready sources remain', async () => {
    const { sut, bot, descriptions } = await makeSut();
    descriptions.sources = [];
    await sut.execute('bot-1');
    expect(bot.description).toBeNull();
    expect(bot.knowledgeDescriptionStatus).toBe('READY');
  });

  it('regenerates when the source state changed during generation', async () => {
    const { sut, bot, descriptions } = await makeSut();
    descriptions.onRead = (readCount) => {
      if (readCount === 2) {
        descriptions.sources = [
          { ...descriptions.sources[0]!, textHash: 'new-hash' },
        ];
      }
    };
    await sut.execute('bot-1');
    expect(bot.description).toBe('Factual summary');
  });

  it('does not read sources when automatic updates are disabled', async () => {
    const { sut, bot, descriptions, generator } = await makeSut(false);
    await sut.execute('bot-1');
    expect(descriptions.readCount).toBe(0);
    expect(bot.description).toBe('Existing description');
    expect(generator.value).toBe('Factual summary');
  });

  it('preserves the previous description when generation fails', async () => {
    const { sut, bot, generator } = await makeSut();
    generator.generate = async () => {
      throw new Error('provider failed');
    };
    await expect(sut.execute('bot-1')).rejects.toThrow('provider failed');
    expect(bot.description).toBe('Existing description');
    expect(bot.knowledgeDescriptionStatus).toBe('FAILED');
  });

  it('does not let an older queued execution finish over a newer one', async () => {
    const { sut, bots, bot } = await makeSut();
    const oldExecution = randomUUID();
    const newExecution = randomUUID();
    await bots.startKnowledgeDescriptionGeneration(
      'bot-1',
      oldExecution,
      new Date(),
    );
    await bots.startKnowledgeDescriptionGeneration(
      'bot-1',
      newExecution,
      new Date(),
    );

    await sut.execute('bot-1', oldExecution);

    expect(bot.description).toBe('Existing description');
    expect(bot.knowledgeDescriptionStatus).toBe('PROCESSING');
  });
});
