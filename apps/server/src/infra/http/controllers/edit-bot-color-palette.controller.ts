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
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import {
  CHAT_COLOR_FIELDS,
  chatThemes,
} from '@/domain/enterprise/entities/value-objects/bot-style';
import type { ChatTheme } from '@training-ia/contracts';
import { EditBotColorPaletteUseCase } from '@/domain/application/use-cases/edit-bot-color-palette';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const paletteSchema = z
  .object(
    Object.fromEntries(
      CHAT_COLOR_FIELDS.map((field) => [
        field,
        z.string().nullable().optional(),
      ]),
    ),
  )
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'É necessário informar pelo menos uma cor.',
  });

type PaletteBody = z.infer<typeof paletteSchema>;
const bodyValidationPipe = new ZodValidationPipe(paletteSchema);

function parseTheme(value: string): ChatTheme {
  const theme = value.toLowerCase();

  if (!chatThemes.includes(theme as ChatTheme)) {
    throw new BadRequestException('Tema inválido.');
  }

  return theme as ChatTheme;
}

@Controller('organization/:orgSlug/bots/:botSlug/style/palettes')
@UseGuards(OrganizationGuard)
export class EditBotColorPaletteController {
  constructor(private readonly editPalette: EditBotColorPaletteUseCase) {}

  @Patch(':theme')
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Param('theme') rawTheme: string,
    @Body(bodyValidationPipe) body: PaletteBody,
    @OrganizationMemberContext() member: OrganizationMember,
  ): Promise<void> {
    const result = await this.editPalette.execute({
      botSlug,
      orgId: member.orgId,
      theme: parseTheme(rawTheme),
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
