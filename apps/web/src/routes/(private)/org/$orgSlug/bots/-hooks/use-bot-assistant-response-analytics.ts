import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchBotAssistantResponseAnalytics } from "@/api/bots/fetch-bot-assistant-response-analytics";
import type { BotAnalyticsParams } from "@/api/bots/bot-analytics-types";

export const botAssistantResponseAnalyticsQueryKey = (
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) => ["bot-assistant-response-analytics", orgSlug, botSlug, params] as const;

export function useBotAssistantResponseAnalyticsQuery(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) {
  return useQuery(
    queryOptions({
      queryKey: botAssistantResponseAnalyticsQueryKey(orgSlug, botSlug, params),
      queryFn: () =>
        fetchBotAssistantResponseAnalytics(orgSlug, botSlug, params),
    }),
  );
}
