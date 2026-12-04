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
import { QuotaService } from '../billing/quota-service';

const MAX_TXT_SIZE = 10 * 1024 * 1024;

export interface UploadBotTxtRequest {
  botSlug: string;
  organizationMember: OrganizationMember;
  fileName: string;
  fileType: string;
  size: number;
  body: Buffer;
}

export type UploadBotTxtResponse = Either<
  | InvalidDocumentTypeError
  | InvalidDocumentSizeError
  | ResourceNotFoundError,
  { document: Document }
>;

@Injectable()
export class UploadBotTxtUseCase {
  constructor(
    private readonly documentsRepository: DocumentRepository,
    private readonly uploader: Uploader,
    private readonly botsRepository: BotRepository,
    private readonly quotas?: QuotaService,
  ) { }

  async execute({
    botSlug,
    organizationMember,
    fileName,
    fileType,
    size,
    body,
  }: UploadBotTxtRequest): Promise<UploadBotTxtResponse> {
    if (fileType !== 'text/plain' || !fileName.toLowerCase().endsWith('.txt')) {
      return left(new InvalidDocumentTypeError());
    }

    if (
      !Number.isSafeInteger(size) ||
      size <= 0 ||
      size > MAX_TXT_SIZE ||
      body.byteLength !== size
    ) {
      return left(new InvalidDocumentSizeError());
    }

    const bot = await this.botsRepository.findBySlugAndOrgId(
      botSlug,
      organizationMember.orgId.toString(),
    );

    if (!bot) return left(new ResourceNotFoundError());

    const documentId = new UniqueEntityId();
    const storageKey = `${fileName}-${documentId.toString()}.txt`;
    const document = Document.create(
      {
        botId: bot.id,
        name: fileName,
        storageKey,
        contentType: 'text/plain',
        size,
      },
      documentId,
    );

    document.startProcessing();

    const operation = async () => {
      await this.uploader.upload({ key: storageKey, contentType: 'text/plain', body });
      await this.documentsRepository.create(document);
    };
    if (this.quotas) {
      await this.quotas.withSourceReservation({ organizationId: organizationMember.orgId.toString(), storageKeys: [storageKey], operation });
    } else {
      await operation();
    }

    return right({ document });
  }
}
