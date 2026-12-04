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

    try {
      return await this.handleWebhook.execute(request.rawBody, signature);
    } catch (error) {
      if (!(error instanceof InvalidWebhookSignatureError)) throw error;
      throw new BadRequestException(
        error instanceof Error ? error.message : 'Webhook Stripe inválido.',
      );
    }
  }
}
