import { Injectable } from '@nestjs/common';
import { Prisma } from '../../../../../prisma/generated/prisma/client';
import type {
  BotAnalyticsRepository,
  FindBotAnalyticsInput,
} from '@/domain/application/repositories/bot-analytics-repository';
import { BotAnalytics } from '@/domain/enterprise/value-objects/bot-analytics';
import { PrismaService } from '@/infra/database/prisma/prisma.service';

type CountRow = { count: number | bigint };
type HeatmapRow = {
  weekday: number | bigint;
  hour: number | bigint;
  count: number | bigint;
};
type WeekdayRow = {
  weekday: number | bigint;
  count: number | bigint;
};
type TimelineRow = {
  date: string;
  count: number | bigint;
};

@Injectable()
export class PrismaBotAnalyticsRepository implements BotAnalyticsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async countConversations(input: FindBotAnalyticsInput) {
    const tables = this.tables();
    const rows = await this.prisma.$queryRaw<CountRow[]>(Prisma.sql`
      SELECT COUNT(*)::bigint AS "count"
      FROM ${tables.conversation} AS conversation
      INNER JOIN ${tables.deployment} AS deployment
        ON deployment."id" = conversation."deploymentId"
      WHERE deployment."botId" = ${input.botId}
        AND ${createdAtBetween('conversation', input)}
    `);

    return toNumber(rows[0]?.count ?? 0);
  }

  async countAssistantResponses(input: FindBotAnalyticsInput) {
    const tables = this.tables();
    const rows = await this.prisma.$queryRaw<CountRow[]>(Prisma.sql`
      SELECT COUNT(*)::bigint AS "count"
      FROM ${tables.message} AS message
      INNER JOIN ${tables.conversation} AS conversation
        ON conversation."id" = message."conversationId"
      INNER JOIN ${tables.deployment} AS deployment
        ON deployment."id" = conversation."deploymentId"
      WHERE deployment."botId" = ${input.botId}
        AND message."role" = 'ASSISTANT'
        AND message."status" = 'COMPLETED'
        AND message."model" IS NOT NULL
        AND ${createdAtBetween('message', input)}
    `);

    return toNumber(rows[0]?.count ?? 0);
  }

  async findQuestionHeatmap(input: FindBotAnalyticsInput) {
    const tables = this.tables();
    const rows = await this.prisma.$queryRaw<HeatmapRow[]>(Prisma.sql`
      SELECT
        EXTRACT(DOW FROM ${createdAtInTimezone('message', input.timezone)})::int AS "weekday",
        EXTRACT(HOUR FROM ${createdAtInTimezone('message', input.timezone)})::int AS "hour",
        COUNT(*)::bigint AS "count"
      FROM ${tables.message} AS message
      INNER JOIN ${tables.conversation} AS conversation
        ON conversation."id" = message."conversationId"
      INNER JOIN ${tables.deployment} AS deployment
        ON deployment."id" = conversation."deploymentId"
      WHERE deployment."botId" = ${input.botId}
        AND message."role" = 'USER'
        AND ${createdAtBetween('message', input)}
      GROUP BY 1, 2
      ORDER BY 1, 2
    `);

    return BotAnalytics.create({
      conversationCount: 0,
      assistantResponseCount: 0,
      questionHeatmap: rows.map((row) => ({
        weekday: toNumber(row.weekday),
        hour: toNumber(row.hour),
        count: toNumber(row.count),
      })),
    }).questionHeatmap;
  }

  async findQuestionWeekdays(input: FindBotAnalyticsInput) {
    const tables = this.tables();
    const rows = await this.prisma.$queryRaw<WeekdayRow[]>(Prisma.sql`
      SELECT
        EXTRACT(DOW FROM ${createdAtInTimezone('message', input.timezone)})::int AS "weekday",
        COUNT(*)::bigint AS "count"
      FROM ${tables.message} AS message
      INNER JOIN ${tables.conversation} AS conversation
        ON conversation."id" = message."conversationId"
      INNER JOIN ${tables.deployment} AS deployment
        ON deployment."id" = conversation."deploymentId"
      WHERE deployment."botId" = ${input.botId}
        AND message."role" = 'USER'
        AND ${createdAtBetween('message', input)}
      GROUP BY 1
      ORDER BY 1
    `);

    return BotAnalytics.create({
      conversationCount: 0,
      assistantResponseCount: 0,
      questionHeatmap: [],
      questionWeekdays: rows.map((row) => ({
        weekday: toNumber(row.weekday),
        count: toNumber(row.count),
      })),
    }).questionWeekdays;
  }

  async findQuestionTimeline(input: FindBotAnalyticsInput) {
    const tables = this.tables();
    const rows = await this.prisma.$queryRaw<TimelineRow[]>(Prisma.sql`
      SELECT
        TO_CHAR(
          (${createdAtInTimezone('message', input.timezone)})::date,
          'YYYY-MM-DD'
        ) AS "date",
        COUNT(*)::bigint AS "count"
      FROM ${tables.message} AS message
      INNER JOIN ${tables.conversation} AS conversation
        ON conversation."id" = message."conversationId"
      INNER JOIN ${tables.deployment} AS deployment
        ON deployment."id" = conversation."deploymentId"
      WHERE deployment."botId" = ${input.botId}
        AND message."role" = 'USER'
        AND ${createdAtBetween('message', input)}
      GROUP BY 1
      ORDER BY 1
    `);

    return BotAnalytics.create({
      conversationCount: 0,
      assistantResponseCount: 0,
      questionHeatmap: [],
      questionTimeline: rows.map((row) => ({
        date: row.date,
        count: toNumber(row.count),
      })),
    }).questionTimeline;
  }

  private tables() {
    return {
      conversation: tableReference(
        this.prisma.databaseSchema,
        'chat_conversation',
      ),
      deployment: tableReference(
        this.prisma.databaseSchema,
        'bot_deployment',
      ),
      message: tableReference(this.prisma.databaseSchema, 'chat_message'),
    };
  }
}

function createdAtBetween(
  alias: string,
  input: FindBotAnalyticsInput,
) {
  return Prisma.sql`
    ${createdAtAsUtc(alias)} >=
      (CAST(${input.from} AS DATE) AT TIME ZONE ${input.timezone})
    AND ${createdAtAsUtc(alias)} <
      ((CAST(${input.to} AS DATE) + INTERVAL '1 day') AT TIME ZONE ${input.timezone})
  `;
}

function createdAtAsUtc(alias: string) {
  // Prisma maps PostgreSQL TIMESTAMP(3) to Date while the column does not
  // retain a timezone. The application persists UTC wall-clock values there.
  return Prisma.sql`(${Prisma.raw(alias)}."createdAt" AT TIME ZONE 'UTC')`;
}

function createdAtInTimezone(alias: string, timezone: string) {
  return Prisma.sql`(${createdAtAsUtc(alias)} AT TIME ZONE ${timezone})`;
}

function tableReference(schema: string | undefined, tableName: string) {
  const table = quoteIdentifier(tableName);
  return Prisma.raw(
    schema ? `${quoteIdentifier(schema)}.${table}` : table,
  );
}

function quoteIdentifier(identifier: string) {
  return `"${identifier.replaceAll('"', '""')}"`;
}

function toNumber(value: number | bigint) {
  return typeof value === 'bigint' ? Number(value) : value;
}
