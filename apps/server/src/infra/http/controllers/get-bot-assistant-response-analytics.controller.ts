import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { GetBotAssistantResponseAnalyticsUseCase } from '@/domain/application/use-cases/get-bot-assistant-response-analytics';
import { InvalidBotAnalyticsQueryError } from '@/domain/application/use-cases/errors/invalid-bot-analytics-query-error';
import type { BotAnalyticsRequest } from '@/domain/application/use-cases/helpers/bot-analytics-query';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { z } from 'zod';

const querySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timezone: z.string().min(1).max(100),
});
type QueryInput = Pick<BotAnalyticsRequest, 'from' | 'to' | 'timezone'>;
const queryPipe = new ZodValidationPipe(querySchema);

@Controller('organization/:orgSlug/bots/:botSlug/analytics/assistant-responses')
@UseGuards(OrganizationGuard)
export class GetBotAssistantResponseAnalyticsController {
  constructor(
    private readonly getAssistantResponseAnalytics: GetBotAssistantResponseAnalyticsUseCase,
  ) {}

  @Get()
  async handle(
    @Param('botSlug') botSlug: string,
    @Query(queryPipe) query: QueryInput,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const { from, to, timezone } = query;
    const { orgId } = organizationMember;

    const result = await this.getAssistantResponseAnalytics.execute({
      orgId,
      botSlug,
      from,
      to,
      timezone,
    });

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message);
        case InvalidBotAnalyticsQueryError:
          throw new BadRequestException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }

    const { assistantResponseCount } = result.value;

    return {
      analytics: { assistantResponseCount },
    };
  }
}
