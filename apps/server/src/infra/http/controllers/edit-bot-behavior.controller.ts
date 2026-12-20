import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import z from 'zod';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { botPersonalities } from '@/domain/enterprise/entities/bot';
import { EditBotBehaviorUseCase } from '@/domain/application/use-cases/edit-bot-behavior';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';

const behaviorSchema = z
  .object({
    personality: z.enum(botPersonalities).optional(),
    language: z.string().trim().min(2).max(20).optional(),
    systemMessage: z.string().trim().max(10000).nullable().optional(),
    generateStarterQuestionsAfterResponse: z.boolean().optional(),
    model: z.string().nullable().optional(),
    temperature: z.number().min(0).max(2).nullable().optional(),
    maxTokens: z.number().int().min(1).max(200000).nullable().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'É necessário informar pelo menos um campo do comportamento.',
  });

type BehaviorBody = z.infer<typeof behaviorSchema>;
const bodyValidationPipe = new ZodValidationPipe(behaviorSchema);

@Controller('organization/:orgSlug/bots/:botSlug/behavior')
@UseGuards(OrganizationGuard)
export class EditBotBehaviorController {
  constructor(private readonly editBehavior: EditBotBehaviorUseCase) {}

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Body(bodyValidationPipe) body: BehaviorBody,
    @OrganizationMemberContext() member: OrganizationMember,
  ): Promise<void> {
    const result = await this.editBehavior.execute({
      botSlug,
      orgId: member.orgId,
      patch: body,
    });

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }
  }
}
