import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { GetBotBehaviorUseCase } from '@/domain/application/use-cases/get-bot-behavior';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { BotBehaviorPresenter } from '../presenters/bot-behavior-presenter';

@Controller('organization/:orgSlug/bots/:botSlug/behavior')
@UseGuards(OrganizationGuard)
export class GetBotBehaviorController {
  constructor(private readonly getBehavior: GetBotBehaviorUseCase) {}

  @Get()
  async handle(
    @Param('botSlug') botSlug: string,
    @OrganizationMemberContext() member: OrganizationMember,
  ) {
    const result = await this.getBehavior.execute({
      botSlug,
      orgId: member.orgId,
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

    return {
      behavior: BotBehaviorPresenter.toHTTP(result.value.behavior),
    };
  }
}
