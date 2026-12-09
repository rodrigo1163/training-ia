import { Injectable } from '@nestjs/common';
import type { BotDeploymentRepository } from '@/domain/application/repositories/bot-deployment-repository';
import type { BotDeployment } from '@/domain/enterprise/entities/bot-deployment';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaBotDeploymentMapper } from '@/infra/database/prisma/mappers/prisma-bot-deployment-mapper';

@Injectable()
export class PrismaBotDeploymentRepository implements BotDeploymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByBotId(botId: string): Promise<BotDeployment | null> {
    const deployment = await this.prisma.botDeployment.findUnique({
      where: { botId },
      include: { allowedOrigins: true },
    });

    if (!deployment) {
      return null;
    }

    return PrismaBotDeploymentMapper.toDomain(deployment);
  }

  async findByPublicKey(publicKey: string): Promise<BotDeployment | null> {
    const deployment = await this.prisma.botDeployment.findUnique({
      where: { publicKey },
      include: { allowedOrigins: true },
    });

    if (!deployment) {
      return null;
    }

    return PrismaBotDeploymentMapper.toDomain(deployment);
  }

  async create(deployment: BotDeployment): Promise<void> {
    const data = PrismaBotDeploymentMapper.toPrisma(deployment);
    const allowedOrigins = deployment.allowedOrigins.getItems().map((origin) =>
      PrismaBotDeploymentMapper.toPrismaAllowedOrigin(deployment, origin),
    );

    await this.prisma.$transaction(async (tx) => {
      await tx.botDeployment.create({ data });

      if (allowedOrigins.length > 0) {
        await tx.botDeploymentAllowedOrigin.createMany({
          data: allowedOrigins,
        });
      }
    });
  }

  async update(deployment: BotDeployment): Promise<void> {
    const deploymentId = deployment.id.toString();
    const newAllowedOrigins = deployment.allowedOrigins
      .getNewItems()
      .map((origin) =>
        PrismaBotDeploymentMapper.toPrismaAllowedOrigin(deployment, origin),
      );
    const removedAllowedOrigins = deployment.allowedOrigins.getRemovedItems();

    await this.prisma.$transaction(async (tx) => {
      await tx.botDeployment.update({
        where: { id: deploymentId },
        data: PrismaBotDeploymentMapper.toPrismaUpdate(deployment),
      });

      if (removedAllowedOrigins.length > 0) {
        await tx.botDeploymentAllowedOrigin.deleteMany({
          where: {
            deploymentId,
            origin: { in: removedAllowedOrigins },
          },
        });
      }

      if (newAllowedOrigins.length > 0) {
        await tx.botDeploymentAllowedOrigin.createMany({
          data: newAllowedOrigins,
        });
      }
    });
  }
}
