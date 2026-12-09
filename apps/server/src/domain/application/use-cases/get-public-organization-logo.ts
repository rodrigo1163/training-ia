import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { Uploader, type DownloadObjectResult } from '../storage/uploader';

type Response = Either<ResourceNotFoundError, DownloadObjectResult>;

@Injectable()
export class GetPublicOrganizationLogoUseCase {
  constructor(private readonly uploader: Uploader) {}

  async execute(key: string | undefined): Promise<Response> {
    if (
      !key ||
      !/^organization-logos\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/.test(
        key,
      )
    ) {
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
