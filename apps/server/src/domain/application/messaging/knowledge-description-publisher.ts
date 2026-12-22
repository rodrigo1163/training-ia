export abstract class KnowledgeDescriptionPublisher {
  abstract publish(botId: string): Promise<void>;
}
