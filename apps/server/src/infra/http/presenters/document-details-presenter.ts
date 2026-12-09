import type { DocumentDetails } from '@/domain/enterprise/entities/value-objects/document-details';

export class DocumentDetailsPresenter {
  private static getType(document: DocumentDetails) {
    if (document.sourceType === 'WEBSITE') return 'WEBSITE' as const;
    if (document.sourceType === 'TEXT') return 'TEXT' as const;

    switch (document.contentType) {
      case 'text/plain':
        return 'TXT' as const;
      case 'application/msword':
        return 'DOC' as const;
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        return 'DOCX' as const;
      default:
        return 'PDF' as const;
    }
  }

  static toHTTP(document: DocumentDetails, fileUrl: string) {
    return {
      id: document.documentId.toString(),
      type: this.getType(document),
      title: document.name,
      sourceUrl: document.sourceUrl ?? null,
      downloadUrl: document.storageKey ? fileUrl : null,
      status: document.status,
      lastUpdatedAt: document.updatedAt.toISOString(),
      markdown: document.markdown,
    };
  }
}
