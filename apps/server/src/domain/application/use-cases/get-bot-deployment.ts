import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { UniqueEntityId } from '@/core/entities/unique-entity-id';
import type { BotDeployment } from '../../enterprise/entities/bot-deployment';
import { BotRepository } from '../repositories/bot-repository';
import { BotDeploymentRepository } from '../repositories/bot-deployment-repository';

interface GetBotDeploymentUseCaseRequest {
  orgId: UniqueEntityId;
  botSlug: string;
}

type GetBotDeploymentUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    deployment: BotDeployment;
  }
>;

@Injectable()
export class GetBotDeploymentUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly deployments: BotDeploymentRepository,
  ) { }

  async execute({
    orgId,
    botSlug,
  }: GetBotDeploymentUseCaseRequest): Promise<GetBotDeploymentUseCaseResponse> {
    const bot = await this.bots.findBySlugAndOrgId(
      botSlug,
      orgId.toString(),
    );

    if (!bot) return left(new ResourceNotFoundError());

    const deployment = await this.deployments.findByBotId(bot.id.toString());

    if (!deployment) return left(new ResourceNotFoundError());

    return right({ deployment });
  }
}
