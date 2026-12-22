import { AggregateRoot } from '@/core/entities/aggregate-root';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { Optional } from '@/core/types/optional';
import type { DocumentContent } from './document-content';
import { DocumentProcessingRequestedEvent } from '../events/document-processing-requested-event';
import { KnowledgeDescriptionUpdateRequestedEvent } from '../events/knowledge-description-update-requested-event';

export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';
export type DocumentSourceType = 'FILE' | 'WEBSITE' | 'TEXT';
export const SUPPORTED_DOCUMENT_EXTENSIONS = [
  '.pdf',
  '.doc',
  '.docx',
  '.txt',
] as const;
export type SupportedDocumentExtension =
  (typeof SUPPORTED_DOCUMENT_EXTENSIONS)[number];

export function getSupportedDocumentExtension(
  fileName: string,
): SupportedDocumentExtension | null {
  const lastDotIndex = fileName.lastIndexOf('.');

  if (lastDotIndex < 0) {
    return null;
  }

  const extension = fileName.slice(lastDotIndex).toLowerCase();

  return SUPPORTED_DOCUMENT_EXTENSIONS.includes(
    extension as SupportedDocumentExtension,
  )
    ? (extension as SupportedDocumentExtension)
    : null;
}

export interface DocumentProps {
  botId: UniqueEntityId;
  name: string;
  sourceType: DocumentSourceType;
  sourceUrl?: string;
  storageKey?: string;
  contentType: string;
  size: number;
  textHash?: string;
  status: DocumentStatus;
  content?: DocumentContent;
  createdAt: Date;
  updatedAt: Date;
}

export class Document extends AggregateRoot<DocumentProps> {
  get botId() {
    return this.props.botId;
  }

  get name() {
    return this.props.name;
  }

  get storageKey() {
    return this.props.storageKey;
  }

  get sourceType() {
    return this.props.sourceType;
  }

  get sourceUrl() {
    return this.props.sourceUrl;
  }

  get contentType() {
    return this.props.contentType;
  }

  get size() {
    return this.props.size;
  }

  get status() {
    return this.props.status;
  }

  get textHash() {
    return this.props.textHash;
  }

  get content() {
    return this.props.content;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  private touch() {
    this.props.updatedAt = new Date();
  }

  set content(content: DocumentContent | undefined) {
    this.props.content = content;
    this.touch();
  }

  updateContent(content: DocumentContent, textHash: string) {
    this.props.content = content;
    this.props.textHash = textHash;
    this.props.status = 'PROCESSING';
    this.touch();
    this.addDomainEvent(new DocumentProcessingRequestedEvent(this));
  }

  startProcessing() {
    if (this.props.status === 'PROCESSING') {
      return;
    }

    if (!this.props.content && !this.props.storageKey) {
      throw new Error('Document requires content or a stored file to process.');
    }

    this.props.status = 'PROCESSING';
    this.touch();
    this.addDomainEvent(new DocumentProcessingRequestedEvent(this));
  }

  requestKnowledgeDescriptionUpdate() {
    this.addDomainEvent(new KnowledgeDescriptionUpdateRequestedEvent(this));
  }

  static create(
    props: Optional<
      DocumentProps,
      'sourceType' | 'status' | 'content' | 'createdAt' | 'updatedAt'
    >,
    id?: UniqueEntityId,
  ) {
    const createdAt = props.createdAt ?? new Date();

    return new Document(
      {
        ...props,
        sourceType: props.sourceType ?? 'FILE',
        status: props.status ?? 'PENDING',
        createdAt,
        updatedAt: props.updatedAt ?? createdAt,
      },
      id,
    );
  }
}
