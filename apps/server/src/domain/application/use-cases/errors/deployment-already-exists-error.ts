import type { UseCaseError } from '@/core/errors/use-case-error';

export class DeploymentAlreadyExistsError extends Error implements UseCaseError {
  constructor() {
    super('O bot já está publicado.');
  }
}
