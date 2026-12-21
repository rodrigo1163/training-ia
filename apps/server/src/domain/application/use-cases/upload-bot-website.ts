import { Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { Document } from '../../enterprise/entities/document';
import { DocumentContent } from '../../enterprise/entities/document-content';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { DocumentRepository } from '../repositories/document-repository';
import { BotRepository } from '../repositories/bot-repository';
import { DocumentExtractor } from '../content/document-extractor';
import { InvalidDocumentSizeError } from './errors/invalid-document-size-error';
import { WebsiteFetchError } from './errors/website-fetch-error';
import { InvalidDocumentTextError } from './errors/invalid-document-text-error';

const MAX_WEBSITE_SIZE = 10 * 1024 * 1024;
const WEBSITE_FETCH_TIMEOUT_MS = 15_000;

type UploadBotWebsiteError =
  | InvalidDocumentSizeError
  | InvalidDocumentTextError
  | WebsiteFetchError
  | ResourceNotFoundError;

@Injectable()
export class UploadBotWebsiteUseCase {
  constructor(
    private readonly documentsRepository: DocumentRepository,
    private readonly extractor: DocumentExtractor,
    private readonly botsRepository: BotRepository,
  ) {}

  async execute({
    botSlug,
    orgId,
    url,
  }: {
    botSlug: string;
    orgId: UniqueEntityId;
    url: string;
  }): Promise<Either<UploadBotWebsiteError, { document: Document }>> {
    const bot = await this.botsRepository.findBySlugAndOrgId(
      botSlug,
      orgId.toString(),
    );
    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    let html: string;
    try {
      const response = await fetch(url, {
        headers: { accept: 'text/html,application/xhtml+xml' },
        redirect: 'follow',
        signal: AbortSignal.timeout(WEBSITE_FETCH_TIMEOUT_MS),
      });

      if (!response.ok) {
        return left(new WebsiteFetchError());
      }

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
    const markdown = (
      await this.extractor.markdown({ contentType: 'text/html', body })
    ).markdown;

    if (!markdown.trim()) {
      return left(new InvalidDocumentTextError());
    }

    const document = Document.create(
      {
        botId: bot.id,
        name: url,
        sourceType: 'WEBSITE',
        sourceUrl: url,
        contentType: 'text/html',
        size: body.byteLength,
      },
      documentId,
    );

    const content = DocumentContent.create({
      documentId,
      markdown,
      version: 1,
    });
    document.updateContent(
      content,
      createHash('sha256').update(markdown, 'utf8').digest('hex'),
    );
    await this.documentsRepository.create(document);

    return right({ document });
  }
}
