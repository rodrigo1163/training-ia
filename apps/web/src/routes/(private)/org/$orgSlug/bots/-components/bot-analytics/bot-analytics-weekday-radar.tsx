import { getRouteApi } from "@tanstack/react-router";

import {
  ChartContainer,
  ChartTooltip,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "@training-ia/ui/components/ui/chart";
import { Button } from "@training-ia/ui/components/ui/button";
import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

import type { BotAnalyticsWeekdayCount } from "@/api/bots/bot-analytics-types";
import {
  getAnalyticsPeriod,
  getBrowserTimezone,
} from "../../-helpers/bot-analytics";
import { useBotQuestionWeekdaysQuery } from "../../-hooks/use-bot-question-weekdays";

const botDetailsRouteApi = getRouteApi("/(private)/org/$orgSlug/bots/$botSlug");

const weekdayLabels = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
] as const;

export function BotAnalyticsWeekdayRadar() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from, to } = botDetailsRouteApi.useSearch();
  const query = useBotQuestionWeekdaysQuery(orgSlug, botSlug, {
    ...getAnalyticsPeriod(from, to),
    timezone: getBrowserTimezone(),
  });

  if (query.isPending) return <WeekdayRadarSkeleton />;
  if (query.isError) {
    return <WeekdayRadarError onRetry={() => void query.refetch()} />;
  }

  const data = buildWeekdayData(query.data.questionWeekdays);
  if (data.every((day) => day.count === 0)) return <WeekdayRadarEmpty />;

  return <WeekdayRadarChart data={data} />;
}

type WeekdayRadarData = {
  day: (typeof weekdayLabels)[number];
  count: number;
};

function buildWeekdayData(weekdayCounts: BotAnalyticsWeekdayCount[]) {
  return weekdayCounts.map(({ weekday, count }) => ({
    day: weekdayLabels[weekday],
    count,
  }));
}

function WeekdayRadarChart({ data }: { data: WeekdayRadarData[] }) {
  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5">
      <div>
        <h2 className="font-medium">Perguntas por dia da semana</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Distribuição das perguntas no período selecionado.
        </p>
      </div>
      <ChartContainer
        className="mx-auto mt-4 h-[18rem] w-full max-w-[30rem] aspect-auto"
        config={{ questions: { label: "Perguntas", color: "var(--chart-1)" } }}
      >
        <ResponsiveContainer height="100%" width="100%">
          <RadarChart data={data} outerRadius="68%">
            <ChartTooltip cursor={false} />
            <PolarAngleAxis dataKey="day" />
            <PolarGrid />
            <Radar
              dataKey="count"
              fill="var(--color-questions)"
              fillOpacity={0.6}
              name="Perguntas"
            />
          </RadarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}

function WeekdayRadarSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5">
      <h2 className="font-medium">Perguntas por dia da semana</h2>
      <Skeleton className="mt-1 h-5 w-64" />
      <Skeleton className="mx-auto mt-4 h-[18rem] w-full max-w-[30rem] rounded-full" />
    </div>
  );
}

function WeekdayRadarError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-lg border p-6 text-center">
      <h2 className="font-medium">Não foi possível carregar o gráfico</h2>
      <p className="text-sm text-muted-foreground">
        Tente novamente para atualizar as perguntas por dia da semana.
      </p>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

function WeekdayRadarEmpty() {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-lg border p-6 text-center">
      <h2 className="font-medium">Nenhuma pergunta no período</h2>
      <p className="text-sm text-muted-foreground">
        O gráfico por dia da semana aparecerá aqui quando houver perguntas.
      </p>
    </div>
  );
}
