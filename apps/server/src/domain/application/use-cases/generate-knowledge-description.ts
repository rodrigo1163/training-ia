import { createHash } from 'node:crypto';
import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { KnowledgeDescriptionGenerator } from '../ai/knowledge-description-generator';
import { BotRepository } from '../repositories/bot-repository';
import {
  KnowledgeDescriptionRepository,
  type KnowledgeDescriptionSource,
} from '../repositories/knowledge-description-repository';
import { KnowledgeDescriptionStatusPublisher } from '../messaging/knowledge-description-status-publisher';

const KNOWLEDGE_SOURCE_LIMIT = 40;
const MAX_SOURCE_LENGTH = 12_000;

function fingerprint(sources: KnowledgeDescriptionSource[]): string {
  return createHash('sha256')
    .update(
      JSON.stringify(
        sources.map((source) => [
          source.id,
          source.version,
          source.textHash,
          source.updatedAt.toISOString(),
        ]),
      ),
    )
    .digest('hex');
}

@Injectable()
export class GenerateKnowledgeDescriptionUseCase {
  private readonly logger = new Logger(
    GenerateKnowledgeDescriptionUseCase.name,
  );

  constructor(
    private readonly bot: BotRepository,
    private readonly descriptions: KnowledgeDescriptionRepository,
    private readonly generator: KnowledgeDescriptionGenerator,
    private readonly statusPublisher: KnowledgeDescriptionStatusPublisher,
  ) {}

  async execute(botId: string, executionId?: string): Promise<void> {
    const bot = await this.bot.findById(botId);

    if (!bot) {
      return;
    }

    let activeExecution = executionId;

    if (!bot.autoUpdateKnowledgeDescription) {
      if (executionId && bot.knowledgeDescriptionStatus === 'PROCESSING') {
        await this.finish(botId, executionId, 'IDLE');
      }
      return;
    }

    if (!executionId && bot.knowledgeDescriptionStatus !== 'PROCESSING') {
      activeExecution = randomUUID();
      const updatedAt = new Date();
      const started = await this.bot.startKnowledgeDescriptionGeneration(
        botId,
        activeExecution,
        updatedAt,
      );
      if (!started) return;
      await this.statusPublisher.publish({
        botId,
        status: 'PROCESSING',
        updatedAt,
      });
    }

    if (bot.knowledgeDescriptionStatus !== 'PROCESSING' || !activeExecution)
      return;

    try {
      await this.generateForCurrentSources(botId, activeExecution);
    } catch (error) {
      this.logger.error(
        `Knowledge description generation failed for bot ${botId}`,
        error,
      );
      await this.finish(botId, activeExecution, 'FAILED');
      throw error;
    }
  }

  private async generateForCurrentSources(
    botId: string,
    executionId: string,
  ): Promise<void> {
    const sources = await this.descriptions.findReadySources(botId, {
      contentLimit: KNOWLEDGE_SOURCE_LIMIT,
      maxContentLength: MAX_SOURCE_LENGTH,
    });

    const initialFingerprint = fingerprint(sources);

    if (sources.length === 0) {
      await this.finish(botId, executionId, 'READY', null);
      return;
    }

    const documents = sources.flatMap((source) =>
      source.markdown === undefined
        ? []
        : [
            {
              name: source.name,
              markdown: source.markdown,
            },
          ],
    );

    if (documents.length === 0) {
      await this.finish(botId, executionId, 'READY', null);
      return;
    }

    const generated = (await this.generator.generate(documents))
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 500);

    if (!generated) {
      throw new Error('Generated knowledge description was empty');
    }

    const currentSources = await this.descriptions.findReadySources(botId, {
      contentLimit: KNOWLEDGE_SOURCE_LIMIT,
      maxContentLength: MAX_SOURCE_LENGTH,
    });

    if (fingerprint(currentSources) !== initialFingerprint) {
      await this.generateForCurrentSources(botId, executionId);
      return;
    }

    const currentBot = await this.bot.findById(botId);
    if (!currentBot?.autoUpdateKnowledgeDescription) {
      await this.finish(botId, executionId, 'IDLE');
      return;
    }

    const applied = await this.finish(botId, executionId, 'READY', generated);
    if (!applied) {
      const latestBot = await this.bot.findById(botId);
      if (latestBot && !latestBot.autoUpdateKnowledgeDescription) {
        await this.finish(botId, executionId, 'IDLE');
      }
    }
  }

  private async finish(
    botId: string,
    executionId: string,
    status: 'IDLE' | 'READY' | 'FAILED',
    description?: string | null,
  ): Promise<boolean> {
    const updatedAt = new Date();
    const finished = await this.bot.finishKnowledgeDescriptionGeneration({
      botId,
      executionId,
      updatedAt,
      status,
      description,
    });
    if (finished)
      await this.statusPublisher.publish({ botId, status, updatedAt });
    return finished;
  }
}
