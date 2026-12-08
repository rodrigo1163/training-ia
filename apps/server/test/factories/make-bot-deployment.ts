import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  BotDeployment,
  type BotDeploymentProps,
} from '../../src/domain/enterprise/entities/bot-deployment';
import { PrismaBotDeploymentMapper } from '../../src/infra/database/prisma/mappers/prisma-bot-deployment-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

export function makeBotDeployment(
  override: Partial<BotDeploymentProps> = {},
  id?: UniqueEntityId,
) {
  return BotDeployment.create(
    {
      botId: new UniqueEntityId(),
      publicKey: `deployment-${randomUUID()}`,
      status: 'ACTIVE',
      allowedOrigins: [],
      createdAt: new Date(),
      updatedAt: null,
      ...override,
    },
    id,
  );
}

@Injectable()
export class BotDeploymentFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaBotDeployment(
    data: Partial<BotDeploymentProps> = {},
    id?: UniqueEntityId,
  ): Promise<BotDeployment> {
    const deployment = makeBotDeployment(data, id);
    const prismaData = PrismaBotDeploymentMapper.toPrisma(deployment);
    const allowedOrigins = deployment.allowedOrigins.map((origin) =>
      PrismaBotDeploymentMapper.toPrismaAllowedOrigin(deployment, origin),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.botDeployment.create({ data: prismaData });

      if (allowedOrigins.length > 0) {
        await tx.botDeploymentAllowedOrigin.createMany({
          data: allowedOrigins,
        });
      }
    });

    return deployment;
  }
}
