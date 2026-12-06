import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  DocumentContent,
  type DocumentContentProps,
} from '../../src/domain/enterprise/entities/document-content';
import { PrismaDocumentContentMapper } from '../../src/infra/database/prisma/mappers/prisma-document-content-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

export function makeDocumentContent(
  override: Partial<DocumentContentProps> = {},
  id?: UniqueEntityId,
) {
  return DocumentContent.create(
    {
      documentId: new UniqueEntityId(),
      markdown: '# Conteúdo de teste',
      version: 1,
      ...override,
    },
    id,
  );
}

@Injectable()
export class DocumentContentFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaDocumentContent(
    data: Partial<DocumentContentProps> = {},
    id?: UniqueEntityId,
  ): Promise<DocumentContent> {
    const content = makeDocumentContent(data, id);

    await this.prisma.documentContent.create({
      data: PrismaDocumentContentMapper.toPrisma(content),
    });

    return content;
  }
}
