export interface KnowledgeDescriptionSource {
  id: string;
  name: string;
  version: number | null;
  textHash: string | null;
  updatedAt: Date;
  markdown?: string;
}

export abstract class KnowledgeDescriptionRepository {
  abstract findReadySources(
    botId: string,
    limits: { contentLimit: number; maxContentLength: number },
  ): Promise<KnowledgeDescriptionSource[]>;
}
