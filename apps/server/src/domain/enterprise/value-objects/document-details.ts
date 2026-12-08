import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';
import type { DocumentSourceType, DocumentStatus } from '../entities/document';

export interface DocumentDetailsProps {
  documentId: UniqueEntityId;
  botId: UniqueEntityId;
  name: string;
  sourceType: DocumentSourceType;
  sourceUrl?: string;
  storageKey?: string;
  contentType: string;
  size: number;
  textHash?: string;
  status: DocumentStatus;
  markdown: string;
  createdAt: Date;
  updatedAt: Date;
}

export class DocumentDetails extends ValueObject<DocumentDetailsProps> {
  get documentId() {
    return this.props.documentId;
  }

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

  get textHash() {
    return this.props.textHash;
  }

  get status() {
    return this.props.status;
  }

  get markdown() {
    return this.props.markdown;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  static create(props: DocumentDetailsProps) {
    return new DocumentDetails(props);
  }
}
