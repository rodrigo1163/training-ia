import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type {
  InvalidChatConfigError,
} from '../../enterprise/entities/value-objects/chat-config';
import {
  ChatConfig,
  normalizeChatConfigPatch,
} from '../../enterprise/entities/value-objects/chat-config';
import { BotStyle, type InvalidBotStyleError } from '../../enterprise/entities/value-objects/bot-style';
import type { Bot, BotChatConfigPatch } from '../../enterprise/entities/bot';
import { BotRepository } from '../repositories/bot-repository';
import { validateChatGenerationConfig } from '../ai/chat-generation-config';

interface EditBotChatConfigUseCaseRequest {
  orgId: UniqueEntityId;
  botSlug: string;
  patch: BotChatConfigPatch;
}

type EditBotChatConfigUseCaseResponse = Either<
  ResourceNotFoundError | InvalidChatConfigError | InvalidBotStyleError,
  { bot: Bot }
>;

@Injectable()
export class EditBotChatConfigUseCase {
  constructor(private readonly bots: BotRepository) {}

  async execute({
    orgId,
    botSlug,
    patch,
  }: EditBotChatConfigUseCaseRequest): Promise<EditBotChatConfigUseCaseResponse> {
    const bot = await this.bots.findBySlugAndOrgId(
      botSlug,
      orgId.toString(),
    );

    if (!bot) return left(new ResourceNotFoundError());

    const { style, ...chatConfigPatch } = patch;
    const normalizedPatch = normalizeChatConfigPatch(chatConfigPatch);
    const nextChatConfig = ChatConfig.create({
      ...bot.chatConfig.toObject(),
      ...normalizedPatch,
    });
    const generationError = validateChatGenerationConfig(nextChatConfig);

    if (generationError) return left(generationError);

    let nextStyle: BotStyle | undefined;
    if (style) {
      nextStyle = BotStyle.create(style);
      if (!nextStyle.isValid()) return left(nextStyle.error!);
    }

    const error = bot.updateChatConfig(normalizedPatch);
    if (error) return left(error);

    if (nextStyle) {
      const styleError = bot.updateStyle(nextStyle);
      if (styleError) return left(styleError);
    }

    await this.bots.update(bot);

    return right({ bot });
  }
}
