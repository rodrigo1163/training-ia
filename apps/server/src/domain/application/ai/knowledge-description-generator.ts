export abstract class KnowledgeDescriptionGenerator {
  abstract generate(
    documents: Array<{ name: string; markdown: string }>,
  ): Promise<string>;
}
