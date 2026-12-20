import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  UseGuards,
} from '@nestjs/common';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { GetBotColorPaletteUseCase } from '@/domain/application/use-cases/get-bot-color-palette';
import { chatThemes } from '@/domain/enterprise/entities/value-objects/bot-style';
import type { ChatTheme } from '@training-ia/contracts';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { BotColorPalettePresenter } from '../presenters/bot-color-palette-presenter';

function parseTheme(value: string): ChatTheme {
  const theme = value.toLowerCase();

  if (!chatThemes.includes(theme as ChatTheme)) {
    throw new BadRequestException('Tema inválido.');
  }

  return theme as ChatTheme;
}

@Controller('organization/:orgSlug/bots/:botSlug/style/palettes')
@UseGuards(OrganizationGuard)
export class GetBotColorPaletteController {
  constructor(private readonly getPalette: GetBotColorPaletteUseCase) {}

  @Get(':theme')
  async handle(
    @Param('botSlug') botSlug: string,
    @Param('theme') rawTheme: string,
    @OrganizationMemberContext() member: OrganizationMember,
  ) {
    const theme = parseTheme(rawTheme);
    const result = await this.getPalette.execute({
      botSlug,
      orgId: member.orgId,
      theme,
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
      palette: BotColorPalettePresenter.toHTTP(theme, result.value.palette),
    };
  }
}
