import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchBotQuestionHeatmap } from "@/api/bots/fetch-bot-question-heatmap";
import type { BotAnalyticsParams } from "@/api/bots/bot-analytics-types";

export const botQuestionHeatmapQueryKey = (
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) => ["bot-question-heatmap", orgSlug, botSlug, params] as const;

export function useBotQuestionHeatmapQuery(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) {
  return useQuery(
    queryOptions({
      queryKey: botQuestionHeatmapQueryKey(orgSlug, botSlug, params),
      queryFn: () => fetchBotQuestionHeatmap(orgSlug, botSlug, params),
    }),
  );
}
