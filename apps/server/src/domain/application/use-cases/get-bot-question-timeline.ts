import { Injectable } from '@nestjs/common';
import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/errors/resource-not-found-error';
import type { BotAnalytics } from '../../enterprise/entities/value-objects/bot-analytics';
import { BotAnalyticsRepository } from '../repositories/bot-analytics-repository';
import { BotRepository } from '../repositories/bot-repository';
import type { BotAnalyticsRequest } from './helpers/bot-analytics-query';

type Response = Either<
  ResourceNotFoundError,
  { questionTimeline: BotAnalytics['questionTimeline'] }
>;

@Injectable()
export class GetBotQuestionTimelineUseCase {
  constructor(
    private readonly bots: BotRepository,
    private readonly analytics: BotAnalyticsRepository,
  ) {}

  async execute({
    orgId,
    botSlug,
    from,
    to,
    timezone,
  }: BotAnalyticsRequest): Promise<Response> {
    const bot = await this.bots.findBySlugAndOrgId(botSlug, orgId.toString());
    if (!bot) {
      return left(new ResourceNotFoundError());
    }

    const questionTimeline = await this.analytics.findQuestionTimeline({
      botId: bot.id.toString(),
      from,
      to,
      timezone,
    });

    return right({ questionTimeline });
  }
}
