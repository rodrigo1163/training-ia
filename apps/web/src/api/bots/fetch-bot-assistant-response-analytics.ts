import { env } from "@/env";

import type { BotAnalyticsParams } from "./bot-analytics-types";

export type BotAssistantResponseAnalyticsResponse = {
  assistantResponseCount: number;
};

export async function fetchBotAssistantResponseAnalytics(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
): Promise<BotAssistantResponseAnalyticsResponse> {
  const searchParams = new URLSearchParams(params);
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/analytics/assistant-responses?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar as respostas da IA.");
  }

  const payload = (await response.json()) as {
    analytics?: Partial<BotAssistantResponseAnalyticsResponse>;
  };
  const analytics = payload.analytics;
  if (
    typeof analytics?.assistantResponseCount !== "number" ||
    !Number.isInteger(analytics.assistantResponseCount) ||
    analytics.assistantResponseCount < 0
  ) {
    throw new Error("O servidor retornou uma contagem de respostas inválida.");
  }

  return { assistantResponseCount: analytics.assistantResponseCount };
}
