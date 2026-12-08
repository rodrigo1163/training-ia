import { Document } from '@/domain/enterprise/entities/document';
import { DocumentContent } from '@/domain/enterprise/entities/document-content';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type {
  Document as PrismaDocument,
  Prisma,
} from '../../../../../prisma/generated/prisma/client';

type PrismaDocumentWithOptionalContent = PrismaDocument & {
  content?: {
    documentId: string;
    markdown: string;
    processedAt: Date;
    version: number;
  } | null;
};

export class PrismaDocumentMapper {
  static toDomain(raw: PrismaDocumentWithOptionalContent): Document {
    const content = raw.content
      ? DocumentContent.create(
        {
          documentId: new UniqueEntityId(raw.content.documentId),
          markdown: raw.content.markdown,
          processedAt: raw.content.processedAt,
          version: raw.content.version,
        },
        new UniqueEntityId(raw.content.documentId),
      )
      : undefined;

    const document = Document.create(
      {
        botId: new UniqueEntityId(raw.botId),
        name: raw.name,
        sourceType: raw.sourceType,
        sourceUrl: raw.sourceUrl ?? undefined,
        storageKey: raw.storageKey ?? undefined,
        contentType: raw.contentType,
        size: raw.size,
        textHash: raw.textHash ?? undefined,
        status: raw.status,
        content,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );

    return document;
  }

  static toPrisma(document: Document): Prisma.DocumentUncheckedCreateInput {
    return {
      id: document.id.toString(),
      botId: document.botId.toString(),
      name: document.name,
      sourceType: document.sourceType,
      sourceUrl: document.sourceUrl,
      storageKey: document.storageKey,
      contentType: document.contentType,
      size: document.size,
      textHash: document.textHash,
      status: document.status,
      createdAt: document.createdAt,
      updatedAt: document.updatedAt,
    };
  }

  static toPrismaUpdate(document: Document): Prisma.DocumentUncheckedUpdateInput {
    return {
      textHash: document.textHash,
      status: document.status,
      updatedAt: document.updatedAt,
    };
  }
}
