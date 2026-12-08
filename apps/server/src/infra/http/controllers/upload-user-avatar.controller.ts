import {
  BadRequestException,
  Controller,
  FileTypeValidator,
  MaxFileSizeValidator,
  ParseFilePipe,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { MAX_AVATAR_FILE_SIZE } from '@/domain/application/use-cases/errors/invalid-avatar-file-error';
import { UploadUserAvatarUseCase } from '@/domain/application/use-cases/upload-user-avatar';

const AVATAR_FILE_TYPES_REGEX = /^image\/(jpeg|jpg|png|webp)$/;

@Controller('account/avatar')
@UseInterceptors(
  FileInterceptor('file', {
    limits: { fileSize: MAX_AVATAR_FILE_SIZE, files: 1 },
  }),
)
export class UploadUserAvatarController {
  constructor(private readonly uploadAvatar: UploadUserAvatarUseCase) {}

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
    @Session() session: UserSession,
  ) {
    const { mimetype: fileType, size, buffer: body } = file;
    const {
      user: { id: userId },
    } = session;

    const result = await this.uploadAvatar.execute({
      body,
      fileType,
      size,
      userId,
    });

    if (result.isLeft()) {
      throw new BadRequestException(result.value.message);
    }

    return { imageUrl: result.value.imageUrl };
  }
}
