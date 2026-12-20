import { BadRequestException, Body, Controller, Get, HttpCode, HttpStatus, NotFoundException, Param, Patch, UseGuards } from '@nestjs/common';
import z from 'zod';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { CHAT_COLOR_FIELDS, chatThemes } from '@/domain/enterprise/entities/value-objects/bot-style';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { GetBotColorPaletteUseCase } from '@/domain/application/use-cases/get-bot-color-palette';
import { EditBotColorPaletteUseCase } from '@/domain/application/use-cases/edit-bot-color-palette';
import { BotColorPalettePresenter } from '../presenters/bot-color-palette-presenter';

const paletteSchema = z.object(Object.fromEntries(CHAT_COLOR_FIELDS.map((field) => [field, z.string().nullable().optional()]))).strict().refine((value) => Object.keys(value).length > 0, { message: 'É necessário informar pelo menos uma cor.' });
type PaletteBody = z.infer<typeof paletteSchema>;

function parseTheme(value: string) {
  const theme = value.toLowerCase();
  if (!chatThemes.includes(theme as (typeof chatThemes)[number])) throw new BadRequestException('Tema inválido.');
  return theme as 'light' | 'dark';
}

@Controller('organization/:orgSlug/bots/:botSlug/style/palettes')
@UseGuards(OrganizationGuard)
export class BotColorPaletteController {
  constructor(private readonly getPalette: GetBotColorPaletteUseCase, private readonly editPalette: EditBotColorPaletteUseCase) {}

  @Get(':theme')
  async get(@Param('botSlug') botSlug: string, @Param('theme') rawTheme: string, @OrganizationMemberContext() member: OrganizationMember) {
    const theme = parseTheme(rawTheme);
    const result = await this.getPalette.execute({ botSlug, orgId: member.orgId, theme });
    if (result.isLeft()) throw new NotFoundException('Bot color palette not found.');
    return { palette: BotColorPalettePresenter.toHTTP(theme, result.value.palette) };
  }

  @Patch(':theme')
  @HttpCode(HttpStatus.NO_CONTENT)
  async patch(@Param('botSlug') botSlug: string, @Param('theme') rawTheme: string, @Body(new ZodValidationPipe(paletteSchema)) body: PaletteBody, @OrganizationMemberContext() member: OrganizationMember) {
    const theme = parseTheme(rawTheme);
    const result = await this.editPalette.execute({ botSlug, orgId: member.orgId, theme, patch: body });
    if (result.isLeft()) {
      const error = result.value;
      if (error instanceof ResourceNotFoundError) throw new NotFoundException(error.message);
      throw new BadRequestException('Invalid bot color palette.');
    }
  }
}
