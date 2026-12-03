import { getRouteApi } from "@tanstack/react-router";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ChartContainer,
  ChartTooltip,
  ResponsiveContainer,
  XAxis,
} from "@training-ia/ui/components/ui/chart";
import { Button } from "@training-ia/ui/components/ui/button";
import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

import type { BotAnalyticsHeatmapCell } from "@/api/bots/bot-analytics-types";
import {
  getAnalyticsPeriod,
  getBrowserTimezone,
} from "../../-helpers/bot-analytics";
import { useBotQuestionHeatmapQuery } from "../../-hooks/use-bot-question-heatmap";

const botDetailsRouteApi = getRouteApi("/(private)/org/$orgSlug/bots/$botSlug");

export function BotAnalyticsHourlyBar() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from, to } = botDetailsRouteApi.useSearch();
  const query = useBotQuestionHeatmapQuery(orgSlug, botSlug, {
    ...getAnalyticsPeriod(from, to),
    timezone: getBrowserTimezone(),
  });

  if (query.isPending) return <HourlyBarSkeleton />;
  if (query.isError) {
    return <HourlyBarError onRetry={() => void query.refetch()} />;
  }

  const data = buildHourlyData(query.data.questionHeatmap);
  if (data.every((hour) => hour.count === 0)) return <HourlyBarEmpty />;

  return <HourlyBarChart data={data} />;
}

type HourlyBarData = {
  hour: string;
  count: number;
};

function buildHourlyData(cells: BotAnalyticsHeatmapCell[]) {
  const totals = new Array<number>(24).fill(0);

  for (const cell of cells) {
    totals[cell.hour] += cell.count;
  }

  return totals.map((count, hour) => ({
    hour: String(hour).padStart(2, "0"),
    count,
  }));
}

function HourlyBarChart({ data }: { data: HourlyBarData[] }) {
  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5">
      <div>
        <h2 className="font-medium">Perguntas por horário</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Distribuição das perguntas ao longo do dia.
        </p>
      </div>
      <ChartContainer
        className="mt-5 h-[18rem] w-full aspect-auto"
        config={{ questions: { label: "Perguntas", color: "var(--chart-1)" } }}
      >
        <ResponsiveContainer height="100%" width="100%">
          <BarChart accessibilityLayer data={data}>
            <CartesianGrid vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="hour"
              interval={2}
              tickFormatter={(value) => `${String(value)}h`}
              tickLine={false}
              tickMargin={10}
            />
            <ChartTooltip cursor={false} />
            <Bar
              dataKey="count"
              fill="var(--color-questions)"
              name="Perguntas"
              radius={8}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}

function HourlyBarSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5">
      <h2 className="font-medium">Perguntas por horário</h2>
      <Skeleton className="mt-1 h-5 w-64" />
      <div className="mt-5 flex h-[18rem] items-end justify-between gap-1">
        {Array.from({ length: 12 }, (_, index) => (
          <Skeleton
            className="w-full rounded-t-sm"
            key={index}
            style={{ height: `${32 + ((index * 17) % 48)}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function HourlyBarError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-lg border p-6 text-center">
      <h2 className="font-medium">Não foi possível carregar o gráfico</h2>
      <p className="text-sm text-muted-foreground">
        Tente novamente para atualizar as perguntas por horário.
      </p>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

function HourlyBarEmpty() {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-lg border p-6 text-center">
      <h2 className="font-medium">Nenhuma pergunta no período</h2>
      <p className="text-sm text-muted-foreground">
        O gráfico por horário aparecerá aqui quando houver perguntas.
      </p>
    </div>
  );
}
