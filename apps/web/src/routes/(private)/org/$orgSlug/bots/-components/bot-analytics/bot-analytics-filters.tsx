import { getRouteApi, useNavigate } from "@tanstack/react-router";

import { Input } from "@training-ia/ui/components/ui/input";
import { Label } from "@training-ia/ui/components/ui/label";

import { getAnalyticsPeriod } from "../../-helpers/bot-analytics";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

export function BotAnalyticsFilters() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from: searchFrom, to: searchTo } = botDetailsRouteApi.useSearch();
  const navigate = useNavigate();
  const period = getAnalyticsPeriod(searchFrom, searchTo);

  const updatePeriod = async (key: "from" | "to", value: string) => {
    await navigate({
      params: { botSlug, orgSlug },
      replace: true,
      search: (previous) => ({
        ...previous,
        tab: "analytics",
        [key]: value,
      }),
      to: "/org/$orgSlug/bots/$botSlug",
    });
  };

  return (
    <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="font-medium">Período</h2>
        <p className="text-sm text-muted-foreground">
          Selecione o intervalo usado para calcular as métricas.
        </p>
      </div>
      <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="analytics-from">Data inicial</Label>
          <Input
            id="analytics-from"
            onChange={(event) => void updatePeriod("from", event.target.value)}
            type="date"
            value={period.from}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="analytics-to">Data final</Label>
          <Input
            id="analytics-to"
            onChange={(event) => void updatePeriod("to", event.target.value)}
            type="date"
            value={period.to}
          />
        </div>
      </div>
    </div>
  );
}
