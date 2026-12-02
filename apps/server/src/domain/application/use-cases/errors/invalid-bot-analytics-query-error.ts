import type { UseCaseError } from '@/core/errors/use-case-error';

export class InvalidBotAnalyticsQueryError
  extends Error
  implements UseCaseError
{
  constructor(message = 'The period or timezone provided is invalid.') {
    super(message);
    this.name = 'InvalidBotAnalyticsQueryError';
  }
}
