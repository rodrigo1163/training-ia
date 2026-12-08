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
import { GetPublicOrganizationLogoUseCase } from '@/domain/application/use-cases/get-public-organization-logo';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';

const querySchema = z.object({
  key: z.string().min(1).optional(),
});

type GetPublicOrganizationLogoQuery = z.infer<typeof querySchema>;

const queryPipe = new ZodValidationPipe(querySchema);

@Controller('public/organization/logo')
@AllowAnonymous()
export class GetPublicOrganizationLogoController {
  constructor(private readonly getLogo: GetPublicOrganizationLogoUseCase) {}

  @Get()
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async handle(@Query(queryPipe) query: GetPublicOrganizationLogoQuery) {
    const { key } = query;
    const result = await this.getLogo.execute(key);

    if (result.isLeft()) {
      throw new NotFoundException('Logo da organização não encontrada.');
    }

    return new StreamableFile(result.value.body, {
      type: result.value.contentType ?? 'image/webp',
    });
  }
}
