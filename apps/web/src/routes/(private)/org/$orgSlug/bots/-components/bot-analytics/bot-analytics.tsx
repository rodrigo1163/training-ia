import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { getAnalyticsPeriod } from "../../-helpers/bot-analytics";

import { BotAnalyticsFilters } from "./bot-analytics-filters";
import { BotAnalyticsHourlyBar } from "./bot-analytics-hourly-bar";
import { BotAnalyticsWeekdayRadar } from "./bot-analytics-weekday-radar";
import { BotAssistantResponseAnalyticsCard } from "./bot-assistant-response-analytics-card";
import { BotConversationAnalyticsCard } from "./bot-conversation-analytics-card";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

export function BotAnalytics() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { tab, from: searchFrom, to: searchTo } =
    botDetailsRouteApi.useSearch();
  const navigate = useNavigate();
  const period = getAnalyticsPeriod(searchFrom, searchTo);

  useEffect(() => {
    if (tab !== "analytics" || (searchFrom && searchTo)) return;

    void navigate({
      params: { botSlug, orgSlug },
      replace: true,
      search: (previous) => ({
        ...previous,
        tab: "analytics",
        from: searchFrom ?? period.from,
        to: searchTo ?? period.to,
      }),
      to: "/org/$orgSlug/bots/$botSlug",
    });
  }, [
    botSlug,
    navigate,
    orgSlug,
    period.from,
    period.to,
    searchFrom,
    searchTo,
    tab,
  ]);

  return (
    <div className="space-y-4">
      <BotAnalyticsFilters />
      <div className="grid gap-4 sm:grid-cols-2">
        <BotConversationAnalyticsCard />
        <BotAssistantResponseAnalyticsCard />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <BotAnalyticsHourlyBar />
        <BotAnalyticsWeekdayRadar />
      </div>
    </div>
  );
}
