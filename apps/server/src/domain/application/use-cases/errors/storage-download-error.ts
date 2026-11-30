import type { UseCaseError } from '@/core/errors/use-case-error';

export class StorageDownloadError extends Error implements UseCaseError {
  constructor() {
    super('Não foi possível carregar o arquivo do documento.');
  }
}
