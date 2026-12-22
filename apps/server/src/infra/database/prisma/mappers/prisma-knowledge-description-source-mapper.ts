import type { KnowledgeDescriptionSource } from '@/domain/application/repositories/knowledge-description-repository';

export interface PrismaKnowledgeDescriptionSourceRow {
  id: string;
  name: string;
  version: number;
  textHash: string | null;
  updatedAt: Date;
  markdown: string | null;
}

export class PrismaKnowledgeDescriptionSourceMapper {
  static toDomain(
    row: PrismaKnowledgeDescriptionSourceRow,
  ): KnowledgeDescriptionSource {
    return {
      id: row.id,
      name: row.name,
      version: row.version,
      textHash: row.textHash,
      updatedAt: row.updatedAt,
      markdown: row.markdown ?? undefined,
    };
  }
}
