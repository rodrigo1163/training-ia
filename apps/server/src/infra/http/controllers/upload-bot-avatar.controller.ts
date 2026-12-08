import {
  BadRequestException,
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  NotFoundException,
  Param,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import { UploadBotAvatarUseCase } from '@/domain/application/use-cases/upload-bot-avatar';
import {
  InvalidAvatarFileError,
  MAX_AVATAR_FILE_SIZE,
} from '@/domain/application/use-cases/errors/invalid-avatar-file-error';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { BotPresenter } from '@/infra/http/presenters/bot-presenter';

const AVATAR_FILE_TYPES_REGEX = /^image\/(jpeg|jpg|png|webp)$/;

@Controller('organization/:orgSlug/bots/:botSlug/avatar')
@UseGuards(OrganizationGuard)
@UseInterceptors(
  FileInterceptor('file', {
    limits: { fileSize: MAX_AVATAR_FILE_SIZE, files: 1 },
  }),
)
export class UploadBotAvatarController {
  constructor(private readonly uploadAvatar: UploadBotAvatarUseCase) {}

  @Post()
  async handle(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: MAX_AVATAR_FILE_SIZE }),
          new FileTypeValidator({ fileType: AVATAR_FILE_TYPES_REGEX }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Param('botSlug') botSlug: string,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const { mimetype: fileType, size, buffer: body } = file;
    const { orgId } = organizationMember;

    const result = await this.uploadAvatar.execute({
      orgId,
      botSlug,
      fileType,
      size,
      body,
    });

    if (result.isLeft()) {
      const error = result.value;
      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message);
        case InvalidAvatarFileError:
          throw new BadRequestException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }

    return { bot: BotPresenter.toHTTP(result.value.bot) };
  }
}
