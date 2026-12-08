import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import { botPersonalities } from '@/domain/enterprise/entities/bot';
import { EditBotUseCase } from '@/domain/application/use-cases/edit-bot';
import { OrganizationMemberContext } from '@/infra/http/decorators/organization-member.decorator';
import { OrganizationGuard } from '@/infra/http/guards/organization.guard';
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation-pipe';
import type { OrganizationMember } from '@/domain/enterprise/entities/organization-member';
import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';
import z from 'zod';

const editBotBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).nullable(),
  personality: z.enum(botPersonalities),
  language: z.string().trim().min(2).max(20),
  systemMessage: z.string().trim().max(10000).nullable(),
});

type EditBotBody = z.infer<typeof editBotBodySchema>;

const bodyValidationPipe = new ZodValidationPipe(editBotBodySchema);

@Controller('organization/:orgSlug/bots')
@UseGuards(OrganizationGuard)
export class EditBotController {
  constructor(private readonly editBot: EditBotUseCase) {}

  @Patch(':botSlug')
  @HttpCode(HttpStatus.NO_CONTENT)
  async handle(
    @Param('botSlug') botSlug: string,
    @Body(bodyValidationPipe) body: EditBotBody,
    @OrganizationMemberContext() organizationMember: OrganizationMember,
  ) {
    const { name, description, personality, language, systemMessage } = body;
    const { orgId } = organizationMember;

    const result = await this.editBot.execute({
      orgId,
      botSlug,
      name,
      description,
      personality,
      language,
      systemMessage,
    });

    if (result.isLeft()) {
      const error = result.value;

      switch (error.constructor) {
        case ResourceNotFoundError:
          throw new NotFoundException(error.message);
        default:
          throw new BadRequestException(error.message);
      }
    }

  }
}
