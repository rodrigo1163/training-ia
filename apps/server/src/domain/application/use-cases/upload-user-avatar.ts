import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { UserRepository } from '../repositories/user-repository';
import { Uploader } from '../storage/uploader';
import {
  InvalidAvatarFileError,
  MAX_AVATAR_FILE_SIZE,
} from './errors/invalid-avatar-file-error';

export interface UploadUserAvatarRequest {
  userId: string;
  fileType: string;
  size: number;
  body: Buffer;
}

export interface UploadUserAvatarResponse {
  imageUrl: string;
}

type Response = Either<
  InvalidAvatarFileError,
  UploadUserAvatarResponse
>;

@Injectable()
export class UploadUserAvatarUseCase {
  constructor(
    private readonly uploader: Uploader,
    private readonly userRepository: UserRepository,
  ) {}

  async execute({
    userId,
    fileType,
    size,
    body,
  }: UploadUserAvatarRequest): Promise<Response> {
    const contentType = fileType === 'image/jpg' ? 'image/jpeg' : fileType;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(contentType)) {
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

    const extension =
      contentType === 'image/jpeg' ? 'jpg' : contentType.slice(6);
    const storageKey = `user-avatars/${userId}/${randomUUID()}.${extension}`;

    await this.uploader.upload({
      key: storageKey,
      contentType,
      body,
    });

    const imageUrl = this.uploader.publicUrl({
      fallbackPath: '/public/account/avatar',
      key: storageKey,
    });

    const user = await this.userRepository.findById(userId);
    if (!user) throw new Error('Usuário não encontrado.');

    user.image = imageUrl;
    await this.userRepository.update(user);

    return right({ imageUrl });
  }
}
