import { env } from "@/env";

import type { BotAnalyticsParams } from "./bot-analytics-types";

export type BotConversationAnalyticsResponse = {
  conversationCount: number;
};

export async function fetchBotConversationAnalytics(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
): Promise<BotConversationAnalyticsResponse> {
  const searchParams = new URLSearchParams(params);
  const response = await fetch(
    `${env.VITE_API_URL}/organization/${encodeURIComponent(orgSlug)}/bots/${encodeURIComponent(botSlug)}/analytics/conversations?${searchParams.toString()}`,
    { credentials: "include" },
  );

  if (!response.ok) {
    throw new Error("Não foi possível carregar as conversas iniciadas.");
  }

  const payload = (await response.json()) as {
    analytics?: Partial<BotConversationAnalyticsResponse>;
  };
  const analytics = payload.analytics;
  if (
    typeof analytics?.conversationCount !== "number" ||
    !Number.isInteger(analytics.conversationCount) ||
    analytics.conversationCount < 0
  ) {
    throw new Error("O servidor retornou uma contagem de conversas inválida.");
  }

  return { conversationCount: analytics.conversationCount };
}
