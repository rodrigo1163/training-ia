import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { GetPublicChatAvatarUseCase } from '@/domain/application/use-cases/get-public-chat-avatar';

@Controller('public/chat/avatar')
@AllowAnonymous()
export class GetPublicChatAvatarController {
  constructor(private readonly getAvatar: GetPublicChatAvatarUseCase) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async handle(@Query('key') key: string | undefined) {
    const result = await this.getAvatar.execute(key);

    if (result.isLeft()) {
      throw new NotFoundException('Avatar do chat não encontrado.');
    }

    return new StreamableFile(result.value.body, {
      type: result.value.contentType ?? 'image/webp',
    });
  }
}
