import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, NotFoundException, Param, Patch, UseGuards } from '@nestjs/common';
import z from 'zod';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { botPersonalities } from '@/domain/enterprise/entities/bot';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { GetBotBehaviorUseCase } from '@/domain/application/use-cases/get-bot-behavior';
import { EditBotBehaviorUseCase } from '@/domain/application/use-cases/edit-bot-behavior';
import { BotBehaviorPresenter } from '../presenters/bot-behavior-presenter';

const behaviorSchema = z.object({
  personality: z.enum(botPersonalities).optional(), language: z.string().trim().min(2).max(20).optional(), systemMessage: z.string().max(10000).nullable().optional(),
  generateStarterQuestionsAfterResponse: z.boolean().optional(), model: z.string().nullable().optional(), temperature: z.number().min(0).max(2).nullable().optional(), maxTokens: z.number().int().min(1).max(200000).nullable().optional(),
}).strict().refine((value) => Object.keys(value).length > 0, { message: 'É necessário informar pelo menos um campo do comportamento.' });
type BehaviorBody = z.infer<typeof behaviorSchema>;

@Controller('organization/:orgSlug/bots/:botSlug/behavior')
@UseGuards(OrganizationGuard)
export class BotBehaviorController {
  constructor(private readonly getBehavior: GetBotBehaviorUseCase, private readonly editBehavior: EditBotBehaviorUseCase) {}

  @Get()
  async get(@Param('botSlug') botSlug: string, @OrganizationMemberContext() member: OrganizationMember) {
    const result = await this.getBehavior.execute({ botSlug, orgId: member.orgId });
    if (result.isLeft()) throw new NotFoundException(result.value.message);
    return { behavior: BotBehaviorPresenter.toHTTP(result.value.behavior) };
  }

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(@Param('botSlug') botSlug: string, @Body(new ZodValidationPipe(behaviorSchema)) body: BehaviorBody, @OrganizationMemberContext() member: OrganizationMember) {
    const result = await this.editBehavior.execute({ botSlug, orgId: member.orgId, patch: body });
    if (result.isLeft()) {
      const error = result.value;
      if (error instanceof ResourceNotFoundError) throw new NotFoundException(error.message);
      throw new BadRequestException(error.message);
    }
  }
}
