import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { GetBotStyleUseCase } from '@/domain/application/use-cases/get-bot-style';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { BotStylePresenter } from '../presenters/bot-style-presenter';

@Controller('organization/:orgSlug/bots/:botSlug/style')
@UseGuards(OrganizationGuard)
export class GetBotStyleController {
  constructor(private readonly getStyle: GetBotStyleUseCase) {}

  @Get()
  async handle(
    @Param('botSlug') botSlug: string,
    @OrganizationMemberContext() member: OrganizationMember,
  ) {
    const result = await this.getStyle.execute({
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
      style: BotStylePresenter.toHTTP(result.value.style),
    };
  }
}
