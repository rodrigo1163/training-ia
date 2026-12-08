import { ProcessingDocument } from '@/domain/enterprise/entities/processing-document';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';

export class PrismaProcessingDocumentMapper {
  static toDomain(raw: {
    id: string;
    botId: string;
    storageKey: string | null;
    contentType: string;
    content?: { markdown: string; version: number } | null;
  }) {
    return new ProcessingDocument({
      id: raw.id,
      botId: raw.botId,
      storageKey: raw.storageKey ?? undefined,
      contentType: raw.contentType,
      content: raw.content
        ? { markdown: raw.content.markdown, version: raw.content.version }
        : undefined,
    });
  }

  static contentToPrismaCreate(input: {
    documentId: string;
    markdown: string;
    processedAt: Date;
    version: number;
  }): Prisma.DocumentContentUncheckedCreateInput {
    return input;
  }

  static contentToPrismaUpdate(input: {
    processedAt: Date;
  }): Prisma.DocumentContentUncheckedUpdateInput {
    return input;
  }

  static chunkToPrismaCreate(input: {
    id: string;
    documentId: string;
    contentVersion: number;
    chunkIndex: number;
    text: string;
  }): Prisma.DocumentChunkUncheckedCreateInput {
    return input;
  }

  static documentToPrismaUpdate(input: {
    status: 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
    textHash?: string;
  }): Prisma.DocumentUncheckedUpdateInput {
    return input;
  }
}
