import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import {
  BotDeployment,
  type BotDeploymentProps,
} from '../../src/domain/enterprise/entities/bot-deployment';
import { AllowedOriginsList } from '../../src/domain/enterprise/entities/value-objects/allowed-origins-list';
import { PrismaBotDeploymentMapper } from '../../src/infra/database/prisma/mappers/prisma-bot-deployment-mapper';
import { PrismaService } from '../../src/infra/database/prisma/prisma.service';

type BotDeploymentFactoryProps = Omit<
  Partial<BotDeploymentProps>,
  'allowedOrigins'
> & {
  allowedOrigins?: string[];
};

export function makeBotDeployment(
  override: BotDeploymentFactoryProps = {},
  id?: UniqueEntityId,
) {
  const { allowedOrigins, ...rest } = override;

  return BotDeployment.create(
    {
      botId: new UniqueEntityId(),
      publicKey: `deployment-${randomUUID()}`,
      status: 'ACTIVE',
      allowedOrigins: AllowedOriginsList.create(allowedOrigins),
      ...rest,
    },
    id,
  );
}

@Injectable()
export class BotDeploymentFactory {
  constructor(private readonly prisma: PrismaService) {}

  async makePrismaBotDeployment(
    data: BotDeploymentFactoryProps = {},
    id?: UniqueEntityId,
  ): Promise<BotDeployment> {
    const deployment = makeBotDeployment(data, id);
    const prismaData = PrismaBotDeploymentMapper.toPrisma(deployment);
    const allowedOrigins = deployment.allowedOrigins.getItems().map((origin) =>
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
