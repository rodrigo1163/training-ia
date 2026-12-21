import { Injectable } from '@nestjs/common';
import { BotBehaviorRepository } from '@/domain/application/repositories/bot-behavior-repository';
import type { BotBehavior } from '@/domain/enterprise/entities/value-objects/bot-behavior';
import { PrismaBotBehaviorMapper } from '../mappers/prisma-bot-behavior-mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaBotBehaviorRepository implements BotBehaviorRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findById(botId: string): Promise<BotBehavior | null> {
    const behavior = await this.prisma.botBehavior.findUnique({
      where: { botId },
    });

    if (!behavior) {
      return null;
    }

    return PrismaBotBehaviorMapper.toDomain(behavior);
  }

  async create(botId: string, behavior: BotBehavior): Promise<void> {
    await this.prisma.botBehavior.create({
      data: PrismaBotBehaviorMapper.toPrisma(botId, behavior),
    });
  }

  async update(botId: string, behavior: BotBehavior): Promise<void> {
    await this.prisma.botBehavior.update({
      where: { botId },
      data: PrismaBotBehaviorMapper.toPrisma(botId, behavior),
    });
  }
}
