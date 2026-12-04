import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { OrganizationMember } from '../../enterprise/entities/organization-member';
import { Document } from '../../enterprise/entities/document';
import { BotRepository } from '../repositories/bot-repository';
import { DocumentRepository } from '../repositories/document-repository';
import { Uploader } from '../storage/uploader';
import { InvalidDocumentSizeError } from './errors/invalid-document-size-error';
import { InvalidDocumentTypeError } from './errors/invalid-document-type-error';
import { SourceReservationCommitError } from '../billing/quota-service';
import { QuotaService } from '../billing/quota-service';

const DOCX_CONTENT_TYPE =
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MAX_DOCX_SIZE = 10 * 1024 * 1024;

export interface UploadBotDocxInput {
  fileName: string;
  fileType: string;
  size: number;
  body: Buffer;
}

interface UploadBotDocxsRequest {
  botSlug: string;
  organizationMember: OrganizationMember;
  files: UploadBotDocxInput[];
}

export type UploadBotDocxsResponse = Either<
  | InvalidDocumentTypeError
  | InvalidDocumentSizeError
  | ResourceNotFoundError,
  { documentIds: string[] }
>;

@Injectable()
export class UploadBotDocxsUseCase {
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
  }: UploadBotDocxsRequest): Promise<UploadBotDocxsResponse> {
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

  private validateFile(file: UploadBotDocxInput) {
    if (
      file.fileType !== DOCX_CONTENT_TYPE ||
      !file.fileName.toLowerCase().endsWith('.docx')
    ) {
      return new InvalidDocumentTypeError();
    }

    if (
      !Number.isSafeInteger(file.size) ||
      file.size <= 0 ||
      file.size > MAX_DOCX_SIZE ||
      file.body.byteLength !== file.size
    ) {
      return new InvalidDocumentSizeError();
    }

    return null;
  }

  private createDocument(botId: UniqueEntityId, file: UploadBotDocxInput) {
    const documentId = new UniqueEntityId();
    const storageKey = `${file.fileName}-${documentId.toString()}.docx`;
    const document = Document.create(
      {
        botId,
        name: file.fileName,
        storageKey,
        contentType: DOCX_CONTENT_TYPE,
        size: file.size,
      },
      documentId,
    );

    document.startProcessing();

    return document;
  }
}
