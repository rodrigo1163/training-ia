import {
  Controller,
  Get,
  Header,
  NotFoundException,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { GetPublicOrganizationLogoUseCase } from '@/domain/application/use-cases/get-public-organization-logo';

@Controller('public/organization/logo')
@AllowAnonymous()
export class GetPublicOrganizationLogoController {
  constructor(private readonly getLogo: GetPublicOrganizationLogoUseCase) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async handle(@Query('key') key: string | undefined) {
    const result = await this.getLogo.execute(key);

    if (result.isLeft()) {
      throw new NotFoundException('Logo da organização não encontrada.');
    }

    return new StreamableFile(result.value.body, {
      type: result.value.contentType ?? 'image/webp',
    });
  }
}
