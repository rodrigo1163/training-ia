import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { Document } from '../../enterprise/entities/document';
import { UniqueEntityId } from '@/core/entities/unique-entity-id'
import type { OrganizationMember } from '../../enterprise/entities/organization-member';
import { DocumentRepository } from '../repositories/document-repository';
import { BotRepository } from '../repositories/bot-repository';
import { Uploader } from '../storage/uploader';
import { InvalidDocumentSizeError } from './errors/invalid-document-size-error';
import { InvalidDocumentTypeError } from './errors/invalid-document-type-error';
import { SourceReservationCommitError } from '../billing/quota-service';
import { QuotaService } from '../billing/quota-service';

const MAX_TXT_SIZE = 10 * 1024 * 1024;

export interface UploadBotTxtInput {
  fileName: string;
  fileType: string;
  size: number;
  body: Buffer;
}

@Injectable()
export class UploadBotTxtsUseCase {
  constructor(
    private readonly documentsRepository: DocumentRepository,
    private readonly uploader: Uploader,
    private readonly botsRepository: BotRepository,
    private readonly quotas?: QuotaService,
  ) { }

  async execute({
    botSlug,
    organizationMember,
    files,
  }: {
    botSlug: string;
    organizationMember: OrganizationMember;
    files: UploadBotTxtInput[];
  }): Promise<Either<Error, { documentIds: string[] }>> {
    for (const file of files) {
      if (
        file.fileType !== 'text/plain' ||
        !file.fileName.toLowerCase().endsWith('.txt')
      ) {
        return left(new InvalidDocumentTypeError());
      }
      if (
        !Number.isSafeInteger(file.size) ||
        file.size <= 0 ||
        file.size > MAX_TXT_SIZE ||
        file.body.byteLength !== file.size
      ) {
        return left(new InvalidDocumentSizeError());
      }
    }

    const bot = await this.botsRepository.findBySlugAndOrgId(
      botSlug,
      organizationMember.orgId.toString(),
    );
    if (!bot) return left(new ResourceNotFoundError());

    const documents = files.map((file) => {
      const documentId = new UniqueEntityId();
      const document = Document.create(
        {
          botId: bot.id,
          name: file.fileName,
          storageKey: `${file.fileName}-${documentId.toString()}.txt`,
          contentType: 'text/plain',
          size: file.size,
        },
        documentId,
      );

      document.startProcessing();
      return document;
    });

    const uploadedKeys: string[] = [];
    try {
      const operation = async () => {
        for (const [index, document] of documents.entries()) {
          await this.uploader.upload({ key: document.storageKey, contentType: 'text/plain', body: files[index].body });
          uploadedKeys.push(document.storageKey);
        }
        await this.documentsRepository.createMany(documents);
      };
      if (this.quotas) {
        await this.quotas.withSourceReservation({ organizationId: organizationMember.orgId.toString(), storageKeys: documents.map((document) => document.storageKey), operation });
      } else {
        await operation();
      }
    } catch (error) {
      if (!(error instanceof SourceReservationCommitError)) {
        await Promise.allSettled(
          uploadedKeys.map((key) => this.uploader.deleteObject({ key })),
        );
      }
      throw error;
    }

    return right({
      documentIds: documents.map((document) => document.id.toString()),
    });
  }
}
