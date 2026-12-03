import { queryOptions, useQuery } from "@tanstack/react-query";

import { fetchBotQuestionWeekdays } from "@/api/bots/fetch-bot-question-weekdays";
import type { BotAnalyticsParams } from "@/api/bots/bot-analytics-types";

export const botQuestionWeekdaysQueryKey = (
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) => ["bot-question-weekdays", orgSlug, botSlug, params] as const;

export function useBotQuestionWeekdaysQuery(
  orgSlug: string,
  botSlug: string,
  params: BotAnalyticsParams,
) {
  return useQuery(
    queryOptions({
      queryKey: botQuestionWeekdaysQueryKey(orgSlug, botSlug, params),
      queryFn: () => fetchBotQuestionWeekdays(orgSlug, botSlug, params),
    }),
  );
}
