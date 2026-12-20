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
  CHAT_STYLE_LIMITS,
  chatFontFamilies,
  chatMessageFontSizes,
  chatShadows,
  floatingPositions,
  launcherIcons,
} from '@/domain/enterprise/entities/value-objects/bot-style';
import { EditBotStyleUseCase } from '@/domain/application/use-cases/edit-bot-style';
import type { BotStylePatch } from '@/domain/application/use-cases/edit-bot-style';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const paletteShape = Object.fromEntries(
  CHAT_COLOR_FIELDS.map((field) => [field, z.string().nullable()]),
) as Record<(typeof CHAT_COLOR_FIELDS)[number], z.ZodNullable<z.ZodString>>;

const styleSchema = z
  .object({
    colors: z
      .object({
        light: z.object(paletteShape).partial().strict().optional(),
        dark: z.object(paletteShape).partial().strict().optional(),
      })
      .partial()
      .strict()
      .optional(),
    inputPlaceholder: z.string().nullable().optional(),
    submitButtonText: z.string().nullable().optional(),
    showMessageTimestamps: z.boolean().optional(),
    starterQuestions: z.array(z.string()).optional(),
    initialMessage: z.string().nullable().optional(),
    headerStatusText: z.string().nullable().optional(),
    launcherSize: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.launcherSize.min)
      .max(CHAT_STYLE_LIMITS.launcherSize.max)
      .nullable()
      .optional(),
    launcherIcon: z.enum(launcherIcons).nullable().optional(),
    chatBorderWidth: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatBorderWidth.min)
      .max(CHAT_STYLE_LIMITS.chatBorderWidth.max)
      .nullable()
      .optional(),
    chatFontFamily: z.enum(chatFontFamilies).nullable().optional(),
    chatMessageFontSize: z.enum(chatMessageFontSizes).nullable().optional(),
    chatWidth: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatWidth.min)
      .max(CHAT_STYLE_LIMITS.chatWidth.max)
      .nullable()
      .optional(),
    chatHeight: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatHeight.min)
      .max(CHAT_STYLE_LIMITS.chatHeight.max)
      .nullable()
      .optional(),
    chatRadius: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatRadius.min)
      .max(CHAT_STYLE_LIMITS.chatRadius.max)
      .nullable()
      .optional(),
    messageRadius: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.messageRadius.min)
      .max(CHAT_STYLE_LIMITS.messageRadius.max)
      .nullable()
      .optional(),
    chatShadow: z.enum(chatShadows).nullable().optional(),
    floatingPosition: z.enum(floatingPositions).nullable().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'É necessário informar pelo menos um campo do estilo.',
  });

type StyleBody = z.infer<typeof styleSchema>;
const bodyValidationPipe = new ZodValidationPipe(styleSchema);

@Controller('organization/:orgSlug/bots/:botSlug/style')
@UseGuards(OrganizationGuard)
export class EditBotStyleController {
  constructor(private readonly editStyle: EditBotStyleUseCase) {}

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Body(bodyValidationPipe) body: StyleBody,
    @OrganizationMemberContext() member: OrganizationMember,
  ): Promise<void> {
    const result = await this.editStyle.execute({
      botSlug,
      orgId: member.orgId,
      patch: body as BotStylePatch,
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
