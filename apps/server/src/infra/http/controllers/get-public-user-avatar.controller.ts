import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import z from 'zod';
import { GetPublicUserAvatarUseCase } from '@/domain/application/use-cases/get-public-user-avatar';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const querySchema = z.object({
  key: z.string().min(1).optional(),
});

type GetPublicUserAvatarQuery = z.infer<typeof querySchema>;

const queryPipe = new ZodValidationPipe(querySchema);

@Controller('public/account/avatar')
@AllowAnonymous()
export class GetPublicUserAvatarController {
  constructor(private readonly getAvatar: GetPublicUserAvatarUseCase) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async handle(@Query(queryPipe) query: GetPublicUserAvatarQuery) {
    const { key } = query;
    const result = await this.getAvatar.execute(key);

    if (result.isLeft()) {
      throw new NotFoundException('Avatar do usuário não encontrado.');
    }

    return new StreamableFile(result.value.body, {
      type: result.value.contentType ?? 'image/webp',
    });
  }
}
