import type { DocumentContent } from '@/domain/enterprise/entities/document-content';
import type {
  DocumentContent as PrismaDocumentContent,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

export class PrismaDocumentContentMapper {
  static toDomain(raw: PrismaDocumentContent) {
    return {
      documentId: raw.documentId,
      markdown: raw.markdown,
      processedAt: raw.processedAt,
      version: raw.version,
    };
  }

  static toPrisma(content: DocumentContent): Prisma.DocumentContentUncheckedCreateInput {
    return {
      documentId: content.documentId.toString(),
      markdown: content.markdown,
      processedAt: content.processedAt,
      version: content.version,
    };
  }

  static toPrismaNestedCreate(
    content: DocumentContent,
  ): Prisma.DocumentContentCreateWithoutDocumentInput {
    return {
      markdown: content.markdown,
      processedAt: content.processedAt,
      version: content.version,
    };
  }

  static toPrismaUpdate(content: DocumentContent): Prisma.DocumentContentUncheckedUpdateInput {
    return {
      markdown: content.markdown,
      processedAt: content.processedAt,
      version: content.version,
    };
  }
}
