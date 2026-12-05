import { env } from "@/env";

import type {
  BotAnalyticsParams,
  BotAnalyticsTimelinePoint,
} from "./bot-analytics-types";

export type BotQuestionTimelineResponse = {
  questionTimeline: BotAnalyticsTimelinePoint[];
};

function isTimelinePoint(value: unknown): value is BotAnalyticsTimelinePoint {
  if (!value || typeof value !== "object") return false;

  const point = value as Record<string, unknown>;
  return (
    typeof point.date === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(point.date) &&
    typeof point.count === "number" &&
    Number.isInteger(point.count) &&
    point.count >= 0
  );
}

export async function fetchBotQuestionTimeline(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
): Promise<BotQuestionTimelineResponse> {
  const searchParams = new URLSearchParams(params);
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/analytics/question-timeline?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar a evolução das perguntas.");
  }

  const payload = (await response.json()) as {
    analytics?: Partial<BotQuestionTimelineResponse>;
  };
  const analytics = payload.analytics;
  if (
    !Array.isArray(analytics?.questionTimeline) ||
    !analytics.questionTimeline.every(isTimelinePoint)
  ) {
    throw new Error("O servidor retornou uma evolução de perguntas inválida.");
  }

  return { questionTimeline: analytics.questionTimeline };
}
