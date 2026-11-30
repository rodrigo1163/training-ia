import type { UseCaseError } from '@/core/errors/use-case-error';

export class BotAlreadyExistsError extends Error implements UseCaseError {
  constructor() {
    super('Já existe um bot com este nome.');
  }
}
