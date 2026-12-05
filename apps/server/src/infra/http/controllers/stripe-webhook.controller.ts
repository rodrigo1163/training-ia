import { BadRequestException, Controller, Headers, Post, RawBodyRequest, Req } from '@nestjs/common';
import type { Request } from 'express';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { HandleStripeWebhookUseCase } from '@/domain/application/use-cases/handle-stripe-webhook';
import { InvalidWebhookSignatureError } from '@/domain/application/payments/errors/invalid-webhook-signature-error';

@Controller('webhooks/stripe')
@AllowAnonymous()
export class StripeWebhookController {
  constructor(private readonly handleWebhook: HandleStripeWebhookUseCase) {}

  @Post()
  async handle(
    @Req() request: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string | undefined,
  ) {
    if (!request.rawBody || !signature) {
      throw new BadRequestException('Webhook Stripe inválido.');
    }

    const result = await this.handleWebhook.execute(request.rawBody, signature);

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case InvalidWebhookSignatureError:
          throw new BadRequestException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }

    const { received, duplicate, ignored } = result.value;

    return {
      webhook: {
        received,
        duplicate,
        ignored,
      },
    };
  }
}
