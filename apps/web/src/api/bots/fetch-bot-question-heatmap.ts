import { env } from "@/env";

import type {
  BotAnalyticsHeatmapCell,
  BotAnalyticsParams,
} from "./bot-analytics-types";

export type BotQuestionHeatmapResponse = {
  questionHeatmap: BotAnalyticsHeatmapCell[];
};

function isHeatmapCell(value: unknown): value is BotAnalyticsHeatmapCell {
  if (!value || typeof value !== "object") return false;

  const cell = value as Record<string, unknown>;
  return (
    typeof cell.weekday === "number" &&
    Number.isInteger(cell.weekday) &&
    cell.weekday >= 0 &&
    cell.weekday <= 6 &&
    typeof cell.hour === "number" &&
    Number.isInteger(cell.hour) &&
    cell.hour >= 0 &&
    cell.hour <= 23 &&
    typeof cell.count === "number" &&
    Number.isInteger(cell.count) &&
    cell.count >= 0
  );
}

export async function fetchBotQuestionHeatmap(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
): Promise<BotQuestionHeatmapResponse> {
  const searchParams = new URLSearchParams(params);
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/analytics/question-heatmap?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar o heatmap de perguntas.");
  }

  const payload = (await response.json()) as {
    analytics?: Partial<BotQuestionHeatmapResponse>;
  };
  const analytics = payload.analytics;
  if (
    !Array.isArray(analytics?.questionHeatmap) ||
    analytics.questionHeatmap.length !== 168 ||
    !analytics.questionHeatmap.every(isHeatmapCell)
  ) {
    throw new Error("O servidor retornou um heatmap inválido.");
  }

  return { questionHeatmap: analytics.questionHeatmap };
}
