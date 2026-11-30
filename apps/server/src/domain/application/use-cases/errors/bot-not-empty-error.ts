import type { UseCaseError } from '@/core/errors/use-case-error';

export class BotNotEmptyError extends Error implements UseCaseError {
  constructor() {
    super('O bot precisa estar vazio antes de ser excluído.');
  }
}
