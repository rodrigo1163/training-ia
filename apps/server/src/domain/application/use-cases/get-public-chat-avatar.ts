import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { isAvatarStorageKey } from '@/domain/enterprise/entities/value-objects/chat-config';
import { Uploader, type DownloadObjectResult } from '../storage/uploader';

type Response = Either<ResourceNotFoundError, DownloadObjectResult>;

@Injectable()
export class GetPublicChatAvatarUseCase {
  constructor(private readonly uploader: Uploader) {}

  async execute(key: string | undefined): Promise<Response> {
    if (!key || !isAvatarStorageKey(key)) {
      return left(new ResourceNotFoundError());
    }

    try {
      const file = await this.uploader.download({ key });

      return right(file);
    } catch {
      return left(new ResourceNotFoundError());
    }
  }
}
