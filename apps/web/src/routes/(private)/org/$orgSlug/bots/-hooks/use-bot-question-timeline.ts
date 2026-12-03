import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchBotQuestionTimeline } from "@/api/bots/fetch-bot-question-timeline";
import type { BotAnalyticsParams } from "@/api/bots/bot-analytics-types";

export const botQuestionTimelineQueryKey = (
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) => ["bot-question-timeline", orgSlug, botSlug, params] as const;

export function useBotQuestionTimelineQuery(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) {
  return useQuery(
    queryOptions({
      queryKey: botQuestionTimelineQueryKey(orgSlug, botSlug, params),
      queryFn: () => fetchBotQuestionTimeline(orgSlug, botSlug, params),
    }),
  );
}
