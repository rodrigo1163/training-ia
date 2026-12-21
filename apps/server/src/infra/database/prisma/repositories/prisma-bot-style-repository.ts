import { Injectable } from '@nestjs/common';
import { BotStyleRepository } from '@/domain/application/repositories/bot-style-repository';
import type { BotStyle } from '@/domain/enterprise/entities/value-objects/bot-style';
import { PrismaBotStyleMapper } from '../mappers/prisma-bot-style-mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaBotStyleRepository implements BotStyleRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findById(botId: string): Promise<BotStyle | null> {
    const style = await this.prisma.botStyle.findUnique({
      where: { botId },
    });

    if (!style) {
      return null;
    }

    return PrismaBotStyleMapper.toDomain(style);
  }

  async create(botId: string, style: BotStyle): Promise<void> {
    await this.prisma.botStyle.create({
      data: PrismaBotStyleMapper.toPrisma(botId, style),
    });
  }

  async update(botId: string, style: BotStyle): Promise<void> {
    await this.prisma.botStyle.update({
      where: { botId },
      data: PrismaBotStyleMapper.toPrisma(botId, style),
    });
  }
}
