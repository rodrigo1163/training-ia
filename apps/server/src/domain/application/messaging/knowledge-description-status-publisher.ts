import type { KnowledgeDescriptionStatus } from './contracts/knowledge-description-status';

export abstract class KnowledgeDescriptionStatusPublisher {
  abstract publish(input: {
    botId: string;
    status: KnowledgeDescriptionStatus;
    updatedAt: Date;
  }): Promise<void>;
}
