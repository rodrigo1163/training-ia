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

const MAX_PDF_SIZE = 10 * 1024 * 1024;

export interface UploadBotPdfInput {
  fileName: string;
  fileType: string;
  size: number;
  body: Buffer;
}

interface UploadBotPdfsUseCaseRequest {
  botSlug: string;
  organizationMember: OrganizationMember;
  files: UploadBotPdfInput[];
}

type UploadBotPdfsUseCaseResponse = Either<
  | InvalidDocumentTypeError
  | InvalidDocumentSizeError
  | ResourceNotFoundError,
  {
    documentIds: string[];
  }
>;

@Injectable()
export class UploadBotPdfsUseCase {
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
  }: UploadBotPdfsUseCaseRequest): Promise<UploadBotPdfsUseCaseResponse> {
    for (const file of files) {
      const validationError = this.validateFile(file);
      if (validationError) {
        return left(validationError);
      }
    }

    const bot = await this.botsRepository.findBySlugAndOrgId(
      botSlug,
      organizationMember.orgId.toString(),
    );

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const documents = files.map((file) => this.createDocument(bot.id, file));
    const uploadedKeys: string[] = [];

    try {
      const operation = async () => {
        for (const [index, document] of documents.entries()) {
          await this.uploader.upload({ key: document.storageKey, contentType: document.contentType, body: files[index].body });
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
        await this.cleanupUploadedObjects(uploadedKeys);
      }
      throw error;
    }

    return right({
      documentIds: documents.map((document) => document.id.toString()),
    });
  }

  private validateFile(file: UploadBotPdfInput) {
    if (
      file.fileType !== 'application/pdf' ||
      !file.fileName.toLowerCase().endsWith('.pdf')
    ) {
      return new InvalidDocumentTypeError();
    }

    if (
      !Number.isSafeInteger(file.size) ||
      file.size <= 0 ||
      file.size > MAX_PDF_SIZE ||
      file.body.byteLength !== file.size
    ) {
      return new InvalidDocumentSizeError();
    }

    return null;
  }

  private createDocument(botId: UniqueEntityId, file: UploadBotPdfInput) {
    const documentId = new UniqueEntityId();
    const storageKey = `${file.fileName}-${documentId.toString()}.pdf`;
    const document = Document.create(
      {
        botId,
        name: file.fileName,
        storageKey,
        contentType: 'application/pdf',
        size: file.size,
        textHash: undefined,
      },
      documentId,
    );

    document.startProcessing();

    return document;
  }

  private async cleanupUploadedObjects(keys: string[]): Promise<void> {
    await Promise.allSettled(
      keys.map((key) => this.uploader.deleteObject({ key })),
    );
  }
}
