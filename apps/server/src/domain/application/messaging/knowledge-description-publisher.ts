export abstract class KnowledgeDescriptionPublisher {
  abstract publish(botId: string, executionId: string): Promise<void>;
}
