import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { Catch } from '@nestjs/common';
import { BillingQuotaExceededError } from '@/domain/application/billing/quota-service';

@Catch(BillingQuotaExceededError)
export class BillingQuotaExceptionFilter implements ExceptionFilter {
  catch(error: BillingQuotaExceededError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse();
    response.status(429).json({
      code: `billing_${error.resource}_quota_exceeded`,
      message: error.message,
      limit: error.limit,
      used: error.used,
    });
  }
}
