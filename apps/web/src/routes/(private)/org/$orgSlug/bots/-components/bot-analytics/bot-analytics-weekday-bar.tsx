import { getRouteApi } from "@tanstack/react-router";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ChartContainer,
  ChartTooltip,
  LabelList,
  ResponsiveContainer,
  XAxis,
  type ChartConfig,
} from "@training-ia/ui/components/ui/chart";
import { Button } from "@training-ia/ui/components/ui/button";
import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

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

const chartConfig = {
  questions: {
    label: "Perguntas",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function BotAnalyticsWeekdayBar() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from, to } = botDetailsRouteApi.useSearch();
  const query = useBotQuestionWeekdaysQuery(orgSlug, botSlug, {
    ...getAnalyticsPeriod(from, to),
    timezone: getBrowserTimezone(),
  });

  if (query.isPending) return <WeekdayBarSkeleton />;
  if (query.isError) {
    return <WeekdayBarError onRetry={() => void query.refetch()} />;
  }

  const data = query.data.questionWeekdays.map(({ weekday, count }) => ({
    day: weekdayLabels[weekday],
    count,
  }));
  if (data.every((day) => day.count === 0)) return <WeekdayBarEmpty />;

  return <WeekdayBarChart data={data} />;
}

function WeekdayBarChart({
  data,
}: {
  data: Array<{ day: string; count: number }>;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <div>
        <h2 className="font-semibold tracking-tight">
          Perguntas por dia da semana
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Comparação entre os dias mais movimentados.
        </p>
      </div>
      <ChartContainer
        className="mt-5 h-[20rem] w-full aspect-auto"
        config={chartConfig}
      >
        <ResponsiveContainer height="100%" width="100%">
          <BarChart accessibilityLayer data={data} margin={{ top: 40 }}>
            <CartesianGrid horizontal={false} />
            <XAxis
              axisLine={false}
              dataKey="day"
              tickFormatter={(value) => value.slice(0, 3)}
              tickLine={false}
              tickMargin={10}
            />
            <ChartTooltip
              cursor={false}
              formatter={(value) => [value, "Perguntas"]}
            />
            <Bar
              dataKey="count"
              fill="var(--color-questions)"
              name="Perguntas"
              radius={8}
            >
              <LabelList
                className="fill-foreground"
                fontSize={12}
                offset={12}
                position="top"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}

function WeekdayBarSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <h2 className="font-semibold tracking-tight">
        Perguntas por dia da semana
      </h2>
      <Skeleton className="mt-1 h-5 w-64" />
      <div className="mt-5 space-y-3">
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton className="h-6 w-full" key={index} />
        ))}
      </div>
    </div>
  );
}

function WeekdayBarError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-xl border p-6 text-center">
      <h2 className="font-medium">Não foi possível carregar a comparação</h2>
      <p className="text-sm text-muted-foreground">
        Tente novamente para atualizar as perguntas por dia.
      </p>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

function WeekdayBarEmpty() {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-xl border p-6 text-center">
      <h2 className="font-medium">Nenhuma pergunta no período</h2>
      <p className="text-sm text-muted-foreground">
        A comparação aparecerá aqui quando houver perguntas.
      </p>
    </div>
  );
}
