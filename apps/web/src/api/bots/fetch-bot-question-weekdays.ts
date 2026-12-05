import { env } from "@/env";

import type {
  BotAnalyticsParams,
  BotAnalyticsWeekdayCount,
} from "./bot-analytics-types";

export type BotQuestionWeekdaysResponse = {
  questionWeekdays: BotAnalyticsWeekdayCount[];
};

function isWeekdayCount(value: unknown): value is BotAnalyticsWeekdayCount {
  if (!value || typeof value !== "object") return false;

  const weekdayCount = value as Record<string, unknown>;
  return (
    typeof weekdayCount.weekday === "number" &&
    Number.isInteger(weekdayCount.weekday) &&
    weekdayCount.weekday >= 0 &&
    weekdayCount.weekday <= 6 &&
    typeof weekdayCount.count === "number" &&
    Number.isInteger(weekdayCount.count) &&
    weekdayCount.count >= 0
  );
}

export async function fetchBotQuestionWeekdays(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
): Promise<BotQuestionWeekdaysResponse> {
  const searchParams = new URLSearchParams(params);
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/analytics/question-weekdays?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar as perguntas por dia.");
  }

  const payload = (await response.json()) as {
    analytics?: Partial<BotQuestionWeekdaysResponse>;
  };
  const analytics = payload.analytics;
  if (
    !Array.isArray(analytics?.questionWeekdays) ||
    analytics.questionWeekdays.length !== 7 ||
    !analytics.questionWeekdays.every(isWeekdayCount) ||
    new Set(analytics.questionWeekdays.map((item) => item.weekday)).size !== 7
  ) {
    throw new Error("O servidor retornou uma distribuição semanal inválida.");
  }

  return { questionWeekdays: analytics.questionWeekdays };
}
