import { Injectable } from '@nestjs/common';
import { BotColorPaletteRepository } from '@/domain/application/repositories/bot-color-palette-repository';
import type { BotColorPalette } from '@/domain/enterprise/entities/value-objects/bot-color-palette';
import type { ChatTheme } from '@training-ia/contracts';
import { PrismaBotColorPaletteMapper } from '../mappers/prisma-bot-color-palette-mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaBotColorPaletteRepository implements BotColorPaletteRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findById(
    botId: string,
    theme: ChatTheme,
  ): Promise<BotColorPalette | null> {
    const palette = await this.prisma.botColorPalette.findUnique({
      where: {
        botId_theme: {
          botId,
          theme: theme.toUpperCase() as 'LIGHT' | 'DARK',
        },
      },
    });

    if (!palette) {
      return null;
    }

    return PrismaBotColorPaletteMapper.toDomain(palette);
  }

  async create(
    botId: string,
    theme: ChatTheme,
    palette: BotColorPalette,
  ): Promise<void> {
    await this.prisma.botColorPalette.create({
      data: PrismaBotColorPaletteMapper.toPrisma(botId, theme, palette),
    });
  }

  async update(
    botId: string,
    theme: ChatTheme,
    palette: BotColorPalette,
  ): Promise<void> {
    const data = PrismaBotColorPaletteMapper.toPrisma(botId, theme, palette);

    await this.prisma.botColorPalette.update({
      where: { botId_theme: { botId, theme: data.theme } },
      data,
    });
  }
}
