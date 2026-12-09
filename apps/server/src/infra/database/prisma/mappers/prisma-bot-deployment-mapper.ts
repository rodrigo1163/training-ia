import { UniqueEntityId } from '@/core/entities/unique-entity-id';
import { BotDeployment } from '@/domain/enterprise/entities/bot-deployment';
import { AllowedOriginsList } from '@/domain/enterprise/entities/value-objects/allowed-origins-list';
import type { Prisma } from '../../../../../prisma/generated/prisma/client';

type PrismaBotDeploymentWithAllowedOrigins = Prisma.BotDeploymentGetPayload<{
  include: { allowedOrigins: true };
}>;

export class PrismaBotDeploymentMapper {
  static toDomain(raw: PrismaBotDeploymentWithAllowedOrigins): BotDeployment {
    return BotDeployment.create(
      {
        botId: new UniqueEntityId(raw.botId),
        publicKey: raw.publicKey,
        status: raw.status,
        allowedOrigins: AllowedOriginsList.create(
          raw.allowedOrigins.map(({ origin }) => origin),
        ),
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
      },
      new UniqueEntityId(raw.id),
    );
  }

  static toPrisma(deployment: BotDeployment): Prisma.BotDeploymentUncheckedCreateInput {
    return {
      id: deployment.id.toString(),
      botId: deployment.botId.toString(),
      publicKey: deployment.publicKey,
      status: deployment.status,
      createdAt: deployment.createdAt,
      updatedAt: deployment.updatedAt,
    };
  }

  static toPrismaAllowedOrigin(
    deployment: BotDeployment,
    origin: string,
  ): Prisma.BotDeploymentAllowedOriginCreateManyInput {
    return {
      deploymentId: deployment.id.toString(),
      origin,
    };
  }

  static toPrismaUpdate(
    deployment: BotDeployment,
  ): Prisma.BotDeploymentUncheckedUpdateInput {
    return {
      status: deployment.status,
      updatedAt: deployment.updatedAt,
    };
  }
}
