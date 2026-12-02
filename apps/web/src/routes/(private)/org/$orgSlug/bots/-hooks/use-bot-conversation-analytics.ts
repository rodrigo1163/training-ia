import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchBotConversationAnalytics } from "@/api/bots/fetch-bot-conversation-analytics";
import type { BotAnalyticsParams } from "@/api/bots/bot-analytics-types";

export const botConversationAnalyticsQueryKey = (
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) => ["bot-conversation-analytics", orgSlug, botSlug, params] as const;

export function useBotConversationAnalyticsQuery(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) {
  return useQuery(
    queryOptions({
      queryKey: botConversationAnalyticsQueryKey(orgSlug, botSlug, params),
      queryFn: () => fetchBotConversationAnalytics(orgSlug, botSlug, params),
    }),
  );
}
