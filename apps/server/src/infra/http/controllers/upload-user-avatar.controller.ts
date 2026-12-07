import {
  BadRequestException,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { MAX_AVATAR_FILE_SIZE } from '@/domain/application/use-cases/errors/invalid-avatar-file-error';
import { UploadUserAvatarUseCase } from '@/domain/application/use-cases/upload-user-avatar';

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
    @UploadedFile() file: Express.Multer.File | undefined,
    @Session() session: UserSession,
  ) {
    if (!file)
      throw new BadRequestException('O arquivo de avatar é obrigatório.');

    const result = await this.uploadAvatar.execute({
      body: file.buffer,
      fileType: file.mimetype,
      size: file.size,
      userId: session.user.id,
    });

    if (result.isLeft()) {
      throw new BadRequestException(result.value.message);
    }

    return { imageUrl: result.value.imageUrl };
  }
}
