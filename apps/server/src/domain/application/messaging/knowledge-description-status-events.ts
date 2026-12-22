import type { KnowledgeDescriptionStatusEvent } from './contracts/knowledge-description-status';

export type KnowledgeDescriptionStatusListener = (
  event: KnowledgeDescriptionStatusEvent,
) => void;

export abstract class KnowledgeDescriptionStatusEventHub {
  abstract subscribe(
    botId: string,
    listener: KnowledgeDescriptionStatusListener,
  ): () => void;
}
