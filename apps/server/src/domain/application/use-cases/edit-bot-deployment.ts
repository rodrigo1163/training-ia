import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type {
  BotDeployment,
  BotDeploymentStatus,
} from '../../enterprise/entities/bot-deployment';
import { AllowedOriginsList } from '../../enterprise/entities/value-objects/allowed-origins-list';
import { BotRepository } from '../repositories/bot-repository';
import { BotDeploymentRepository } from '../repositories/bot-deployment-repository';

interface EditBotDeploymentUseCaseRequest {
  orgId: UniqueEntityId;
  botSlug: string;
  allowedOrigins?: string[];
  status?: BotDeploymentStatus;
}

type EditBotDeploymentUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    deployment: BotDeployment;
  }
>;

@Injectable()
export class EditBotDeploymentUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly deployments: BotDeploymentRepository,
  ) { }

  async execute({
    orgId,
    botSlug,
    allowedOrigins,
    status,
  }: EditBotDeploymentUseCaseRequest): Promise<EditBotDeploymentUseCaseResponse> {
    const bot = await this.bots.findBySlugAndOrgId(
      botSlug,
      orgId.toString(),
    );

    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const deployment = await this.deployments.findByBotId(bot.id.toString());

    if (!deployment) {
      return left(new ResourceNotFoundError());
    }

    if (allowedOrigins !== undefined) {
      const allowedOriginsList = AllowedOriginsList.create(
        deployment.allowedOrigins.getItems(),
      );
      const newAllowedOrigins = AllowedOriginsList.create(allowedOrigins);

      allowedOriginsList.update(newAllowedOrigins.getItems());
      deployment.allowedOrigins = allowedOriginsList;
    }

    if (status) {
      deployment.status = status;
    }

    await this.deployments.update(deployment);

    return right({ deployment });
  }
}
