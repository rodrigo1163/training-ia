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
import { WebsiteFetchError } from './errors/website-fetch-error';
import { QuotaService } from '../billing/quota-service';

const MAX_WEBSITE_SIZE = 10 * 1024 * 1024;
const WEBSITE_FETCH_TIMEOUT_MS = 15_000;

type UploadBotWebsiteError =
  | InvalidDocumentSizeError
  | WebsiteFetchError
  | ResourceNotFoundError;

@Injectable()
export class UploadBotWebsiteUseCase {
  constructor(
    private readonly documentsRepository: DocumentRepository,
    private readonly uploader: Uploader,
    private readonly botsRepository: BotRepository,
    private readonly quotas?: QuotaService,
  ) { }

  async execute({
    botSlug,
    organizationMember,
    url,
  }: {
    botSlug: string;
    organizationMember: OrganizationMember;
    url: string;
  }): Promise<Either<UploadBotWebsiteError, { document: Document }>> {
    const bot = await this.botsRepository.findBySlugAndOrgId(
      botSlug,
      organizationMember.orgId.toString(),
    );
    if (!bot) return left(new ResourceNotFoundError());

    let html: string;
    try {
      const response = await fetch(url, {
        headers: { accept: 'text/html,application/xhtml+xml' },
        redirect: 'follow',
        signal: AbortSignal.timeout(WEBSITE_FETCH_TIMEOUT_MS),
      });

      if (!response.ok) return left(new WebsiteFetchError());

      const contentLength = Number(response.headers.get('content-length'));

      if (Number.isFinite(contentLength) && contentLength > MAX_WEBSITE_SIZE) {
        return left(new InvalidDocumentSizeError());
      }

      html = await response.text();
    } catch {
      return left(new WebsiteFetchError());
    }

    const body = Buffer.from(html, 'utf8');

    if (body.byteLength === 0 || body.byteLength > MAX_WEBSITE_SIZE) {
      return left(new InvalidDocumentSizeError());
    }

    const documentId = new UniqueEntityId();
    const storageKey = `website-${documentId.toString()}.html`;
    const document = Document.create(
      {
        botId: bot.id,
        name: url,
        storageKey,
        contentType: 'text/html',
        size: body.byteLength,
      },
      documentId,
    );

    document.startProcessing();

    const operation = async () => {
      await this.uploader.upload({ key: storageKey, contentType: 'text/html', body });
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
