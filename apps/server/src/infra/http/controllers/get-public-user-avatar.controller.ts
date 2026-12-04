import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { GetPublicUserAvatarUseCase } from '@/domain/application/use-cases/get-public-user-avatar';

@Controller('public/account/avatar')
@AllowAnonymous()
export class GetPublicUserAvatarController {
  constructor(private readonly getAvatar: GetPublicUserAvatarUseCase) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async handle(@Query('key') key: string | undefined) {
    const result = await this.getAvatar.execute(key);

    if (result.isLeft()) {
      throw new NotFoundException('Avatar do usuário não encontrado.');
    }

    return new StreamableFile(result.value.body, {
      type: result.value.contentType ?? 'image/webp',
    });
  }
}
