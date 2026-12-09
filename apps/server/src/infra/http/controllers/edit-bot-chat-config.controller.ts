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
import { MAX_CHAT_MESSAGE_LIMIT } from '@/domain/enterprise/entities/value-objects/chat-config';
import type { BotChatConfigPatch } from '@/domain/enterprise/entities/bot';
import {
  CHAT_COLOR_FIELDS,
  CHAT_STYLE_LIMITS,
  chatFontFamilies,
  chatMessageFontSizes,
  chatShadows,
  floatingPositions,
  launcherIcons,
} from '@/domain/enterprise/entities/value-objects/bot-style';
import { EditBotChatConfigUseCase } from '@/domain/application/use-cases/edit-bot-chat-config';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const colorPaletteShape = Object.fromEntries(
  CHAT_COLOR_FIELDS.map((field) => [field, z.string().nullable()]),
) as Record<(typeof CHAT_COLOR_FIELDS)[number], z.ZodNullable<z.ZodString>>;

const styleSchema = z
  .object({
    avatarUrl: z.string().nullable(),
    colors: z
      .object({
        light: z.object(colorPaletteShape).strict(),
        dark: z.object(colorPaletteShape).strict(),
      })
      .strict(),
    launcherSize: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.launcherSize.min)
      .max(CHAT_STYLE_LIMITS.launcherSize.max)
      .nullable(),
    launcherIcon: z.enum(launcherIcons).nullable(),
    chatBorderWidth: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatBorderWidth.min)
      .max(CHAT_STYLE_LIMITS.chatBorderWidth.max)
      .nullable(),
    chatFontFamily: z.enum(chatFontFamilies).nullable(),
    chatMessageFontSize: z.enum(chatMessageFontSizes).nullable(),
    chatWidth: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatWidth.min)
      .max(CHAT_STYLE_LIMITS.chatWidth.max)
      .nullable(),
    chatHeight: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatHeight.min)
      .max(CHAT_STYLE_LIMITS.chatHeight.max)
      .nullable(),
    chatRadius: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.chatRadius.min)
      .max(CHAT_STYLE_LIMITS.chatRadius.max)
      .nullable(),
    messageRadius: z
      .number()
      .int()
      .min(CHAT_STYLE_LIMITS.messageRadius.min)
      .max(CHAT_STYLE_LIMITS.messageRadius.max)
      .nullable(),
    chatShadow: z.enum(chatShadows).nullable(),
    floatingPosition: z.enum(floatingPositions).nullable(),
  })
  .strict();

const chatConfigPatchSchema = z
  .object({
    inputPlaceholder: z.string().nullable(),
    submitButtonText: z.string().nullable(),
    showMessageTimestamps: z.boolean(),
    starterQuestions: z.array(z.string()),
    generateStarterQuestionsAfterResponse: z.boolean(),
    initialMessage: z.string().nullable(),
    headerStatusText: z.string().nullable(),
    style: styleSchema,
    chatBackgroundColor: z.string().nullable(),
    headerFooterBackgroundColor: z.string().nullable(),
    footerBackgroundColor: z.string().nullable(),
    inputBackgroundColor: z.string().nullable(),
    inputTextColor: z.string().nullable(),
    starterQuestionsTextColor: z.string().nullable(),
    assistantMessageBackgroundColor: z.string().nullable(),
    userMessageBackgroundColor: z.string().nullable(),
    chatWidth: z.number().int().nullable(),
    chatHeight: z.number().int().nullable(),
    chatRadius: z.number().int().nullable(),
    messageRadius: z.number().int().nullable(),
    chatShadow: z.string().nullable(),
    floatingPosition: z.string().nullable(),
    model: z.string().nullable(),
    temperature: z.number().nullable(),
    maxTokens: z.number().nullable(),
    maxMessagesPerDay: z
      .number({ error: 'O máximo de mensagens por dia deve ser um número.' })
      .int({ error: 'O máximo de mensagens por dia deve ser um número inteiro.' })
      .min(1, { error: 'O máximo de mensagens por dia deve ser de pelo menos 1.' })
      .max(MAX_CHAT_MESSAGE_LIMIT, {
        error: `O máximo de mensagens por dia deve ser de no máximo ${MAX_CHAT_MESSAGE_LIMIT}.`,
      })
      .nullable(),
    maxUserMessagesPerConversation: z
      .number({
        error: 'O máximo de mensagens do usuário por conversa deve ser um número.',
      })
      .int({
        error: 'O máximo de mensagens do usuário por conversa deve ser um número inteiro.',
      })
      .min(1, {
        error: 'O máximo de mensagens do usuário por conversa deve ser de pelo menos 1.',
      })
      .max(MAX_CHAT_MESSAGE_LIMIT, {
        error: `O máximo de mensagens do usuário por conversa deve ser de no máximo ${MAX_CHAT_MESSAGE_LIMIT}.`,
      })
      .nullable(),
  })
  .strict()
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'É necessário informar pelo menos um campo da configuração do chat.',
  });

type ChatConfigPatchBody = z.infer<typeof chatConfigPatchSchema>;
const bodyValidationPipe = new ZodValidationPipe(chatConfigPatchSchema);

@Controller('organization/:orgSlug/bots/:botSlug/chat-config')
@UseGuards(OrganizationGuard)
export class EditBotChatConfigController {
  constructor(private readonly editChatConfig: EditBotChatConfigUseCase) {}

  @Patch()
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Body(bodyValidationPipe) body: ChatConfigPatchBody,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const {
      inputPlaceholder,
      submitButtonText,
      showMessageTimestamps,
      starterQuestions,
      generateStarterQuestionsAfterResponse,
      initialMessage,
      headerStatusText,
      style,
      chatBackgroundColor,
      headerFooterBackgroundColor,
      footerBackgroundColor,
      inputBackgroundColor,
      inputTextColor,
      starterQuestionsTextColor,
      assistantMessageBackgroundColor,
      userMessageBackgroundColor,
      chatWidth,
      chatHeight,
      chatRadius,
      messageRadius,
      chatShadow,
      floatingPosition,
      model,
      temperature,
      maxTokens,
      maxMessagesPerDay,
      maxUserMessagesPerConversation,
    } = body;
    const { orgId } = organizationMember;

    const result = await this.editChatConfig.execute({
      orgId,
      botSlug,
      patch: {
        inputPlaceholder,
        submitButtonText,
        showMessageTimestamps,
        starterQuestions,
        generateStarterQuestionsAfterResponse,
        initialMessage,
        headerStatusText,
        style,
        chatBackgroundColor,
        headerFooterBackgroundColor,
        footerBackgroundColor,
        inputBackgroundColor,
        inputTextColor,
        starterQuestionsTextColor,
        assistantMessageBackgroundColor,
        userMessageBackgroundColor,
        chatWidth,
        chatHeight,
        chatRadius,
        messageRadius,
        chatShadow,
        floatingPosition,
        model,
        temperature,
        maxTokens,
        maxMessagesPerDay,
        maxUserMessagesPerConversation,
      } as BotChatConfigPatch,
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
