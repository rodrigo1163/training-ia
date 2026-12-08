import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  NotFoundException,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import type { Request } from 'express';
import z from 'zod';
import { GenerateStarterQuestionUseCase } from '@/domain/application/use-cases/generate-starter-question';
import {
  InvalidStarterQuestionError,
  OriginNotAllowedError,
  PublicChatNotFoundError,
} from '@/domain/application/use-cases/errors/public-chat-errors';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const bodySchema = z.object({
  conversationId: z.uuid(),
  userMessageId: z.uuid(),
  slot: z.number().int().min(0).max(2),
  clickedQuestion: z.string().trim().min(1).max(120),
});
type GenerateStarterQuestionBody = z.infer<typeof bodySchema>;
const bodyPipe = new ZodValidationPipe(bodySchema);

@Controller('public/chat/:deploymentKey/starter-questions')
@AllowAnonymous()
export class GenerateStarterQuestionController {
  constructor(
    private readonly generateStarterQuestion: GenerateStarterQuestionUseCase,
  ) { }

  @Post()
  async handle(
    @Param('deploymentKey') deploymentKey: string,
    @Body(bodyPipe) body: GenerateStarterQuestionBody,
    @Req() request: Request,
  ) {
    const { conversationId, userMessageId, slot, clickedQuestion } = body;
    const abortController = new AbortController();
    const onClose = () => abortController.abort();
    request.on('aborted', onClose);

    try {
      const result = await this.generateStarterQuestion.execute({
        deploymentKey,
        origin: request.get('origin'),
        conversationId,
        userMessageId,
        slot,
        clickedQuestion,
        signal: abortController.signal,
      });

      if (result.isLeft()) {
        const error = result.value;

        switch (error.constructor) {
          case PublicChatNotFoundError:
            throw new NotFoundException(error.message);
          case OriginNotAllowedError:
            throw new ForbiddenException(error.message);
          case InvalidStarterQuestionError:
            throw new BadRequestException(error.message);
          default:
            throw new BadRequestException(
              'Não foi possível processar a pergunta inicial.',
            );
        }
      }

      const { question } = result.value;

      return {
        starterQuestion: { question },
      };
    } finally {
      request.off('aborted', onClose);
    }
  }
}
