import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { BotRepository } from '../repositories/bot-repository';
import { Uploader } from '../storage/uploader';
import { BotStyle } from '../../enterprise/entities/value-objects/bot-style';
import {
  InvalidAvatarFileError,
  MAX_AVATAR_FILE_SIZE,
} from './errors/invalid-avatar-file-error';

export interface UploadBotAvatarRequest {
  orgId: UniqueEntityId;
  botSlug: string;
  fileType: string;
  size: number;
  body: Buffer;
}

type UploadBotAvatarResponse = Either<
  ResourceNotFoundError | InvalidAvatarFileError,
  { bot: import('../../enterprise/entities/bot').Bot }
>;

@Injectable()
export class UploadBotAvatarUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly uploader: Uploader,
  ) {}

  async execute({
    orgId,
    botSlug,
    fileType,
    size,
    body,
  }: UploadBotAvatarRequest): Promise<UploadBotAvatarResponse> {
    const contentType = fileType === 'image/jpg' ? 'image/jpeg' : fileType;
    if (!/^image\/(jpeg|png|webp)$/.test(contentType)) {
      return left(
        new InvalidAvatarFileError(
          'O avatar deve ser uma imagem PNG, JPG, JPEG ou WebP.',
        ),
      );
    }

    if (
      !Number.isSafeInteger(size) ||
      size <= 0 ||
      size > MAX_AVATAR_FILE_SIZE ||
      body.byteLength !== size
    ) {
      return left(
        new InvalidAvatarFileError('Os arquivos de avatar devem ter no máximo 2 MB.'),
      );
    }

    const bot = await this.bots.findBySlugAndOrgId(
      botSlug,
      orgId.toString(),
    );
    if (!bot) return left(new ResourceNotFoundError());

    const extension =
      contentType === 'image/jpeg' ? 'jpg' : contentType.slice(6);
    const storageKey = `chat-avatars/${bot.id.toString()}/${randomUUID()}.${extension}`;
    await this.uploader.upload({
      key: storageKey,
      contentType,
      body,
    });

    const previousStorageKey = bot.chatConfig.avatarStorageKey;
    const configError = bot.updateChatConfig({
      avatarUrl: this.uploader.publicUrl({ key: storageKey }),
      avatarStorageKey: storageKey,
    });

    if (configError) {
      await this.uploader.deleteObject({ key: storageKey });
      return left(configError);
    }

    const nextStyle = BotStyle.create({
      ...bot.style.toContract(),
      avatarUrl: this.uploader.publicUrl({ key: storageKey }),
    });
    if (!nextStyle.isValid()) {
      await this.uploader.deleteObject({ key: storageKey });
      throw nextStyle.error;
    }
    bot.updateStyle(nextStyle);

    await this.bots.update(bot);

    if (previousStorageKey && previousStorageKey !== storageKey) {
      await this.uploader.deleteObject({ key: previousStorageKey });
    }


    return right({ bot });
  }
}
