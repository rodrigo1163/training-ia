import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import { KnowledgeDescriptionRepository } from '@/domain/application/repositories/knowledge-description-repository';
import { PrismaKnowledgeDescriptionSourceMapper } from '../mappers/prisma-knowledge-description-source-mapper';
import type { PrismaKnowledgeDescriptionSourceRow } from '../mappers/prisma-knowledge-description-source-mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaKnowledgeDescriptionRepository extends KnowledgeDescriptionRepository {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findReadySources(
    botId: string,
    limits: { contentLimit: number; maxContentLength: number },
  ) {
    const rows = await this.prisma.$queryRaw<
      PrismaKnowledgeDescriptionSourceRow[]
    >(
      Prisma.sql`
        WITH ready_sources AS (
          SELECT
            d."id",
            d."name",
            d."textHash",
            d."updatedAt",
            dc."version",
            CASE
              WHEN ROW_NUMBER() OVER (ORDER BY d."id") <= ${limits.contentLimit}
                THEN LEFT(dc."markdown", ${limits.maxContentLength})
              ELSE NULL
            END AS "markdown"
          FROM "document" d
          INNER JOIN "document_content" dc
            ON dc."documentId" = d."id"
          WHERE d."botId" = ${botId}
            AND d."status" = 'READY'::"DocumentStatus"
        )
        SELECT "id", "name", "textHash", "updatedAt", "version", "markdown"
        FROM ready_sources
        ORDER BY "id" ASC
      `,
    );

    return rows.map(PrismaKnowledgeDescriptionSourceMapper.toDomain);
  }
}
