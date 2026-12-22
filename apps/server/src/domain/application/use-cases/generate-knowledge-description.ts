import { createHash } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { KnowledgeDescriptionGenerator } from '../ai/knowledge-description-generator';
import { BotRepository } from '../repositories/bot-repository';
import {
  KnowledgeDescriptionRepository,
  type KnowledgeDescriptionSource,
} from '../repositories/knowledge-description-repository';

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
  ) { }

  async execute(botId: string): Promise<void> {
    const bot = await this.bot.findById(botId);

    if (!bot) {
      return;
    }

    if (!bot.autoUpdateKnowledgeDescription) {
      return;
    }

    const sources = await this.descriptions.findReadySources(botId, {
      contentLimit: KNOWLEDGE_SOURCE_LIMIT,
      maxContentLength: MAX_SOURCE_LENGTH,
    });

    const initialFingerprint = fingerprint(sources);

    if (sources.length === 0) {
      await this.bot.updateKnowledgeDescriptionIfEnabled(botId, null);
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
      return;
    }

    try {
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
        return;
      }

      await this.bot.updateKnowledgeDescriptionIfEnabled(botId, generated);

    } catch (error) {
      this.logger.error(
        `Knowledge description generation failed for bot ${botId}`,
        error,
      );
      throw error;
    }
  }
}
