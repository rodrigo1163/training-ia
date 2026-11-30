import { UseCaseError } from '@/core/errors/use-case-error';

export class WebsiteFetchError extends Error implements UseCaseError {
  constructor() {
    super('Não foi possível acessar o site.');
  }
}
