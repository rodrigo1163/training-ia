import { getRouteApi } from "@tanstack/react-router";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ChartContainer,
  ChartTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "@training-ia/ui/components/ui/chart";
import { Button } from "@training-ia/ui/components/ui/button";
import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

import {
  getAnalyticsPeriod,
  getBrowserTimezone,
} from "../../-helpers/bot-analytics";
import { useBotQuestionTimelineQuery } from "../../-hooks/use-bot-question-timeline";

const botDetailsRouteApi = getRouteApi("/(private)/org/$orgSlug/bots/$botSlug");

const chartConfig = {
  questions: {
    label: "Perguntas",
    color: "var(--chart-1)",
  },
};

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

export function BotAnalyticsTimeline() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from, to } = botDetailsRouteApi.useSearch();
  const query = useBotQuestionTimelineQuery(orgSlug, botSlug, {
    ...getAnalyticsPeriod(from, to),
    timezone: getBrowserTimezone(),
  });

  if (query.isPending) return <TimelineSkeleton />;
  if (query.isError) {
    return <TimelineError onRetry={() => void query.refetch()} />;
  }
  if (query.data.questionTimeline.length === 0) return <TimelineEmpty />;

  return <TimelineChart data={query.data.questionTimeline} />;
}

function TimelineChart({
  data,
}: {
  data: Array<{ date: string; count: number }>;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <div>
        <h2 className="font-semibold tracking-tight">
          Perguntas ao longo do período
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Evolução diária das perguntas recebidas.
        </p>
      </div>
      <ChartContainer
        className="mt-5 h-[20rem] w-full aspect-auto"
        config={chartConfig}
      >
        <ResponsiveContainer height="100%" width="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              axisLine={false}
              dataKey="date"
              tickFormatter={formatDateLabel}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis allowDecimals={false} axisLine={false} tickLine={false} width={32} />
            <ChartTooltip
              cursor={false}
              formatter={(value) => [value, "Perguntas"]}
              labelFormatter={formatDateLabel}
            />
            <Area
              dataKey="count"
              fill="var(--color-questions)"
              fillOpacity={0.2}
              name="Perguntas"
              stroke="var(--color-questions)"
              strokeWidth={2}
              type="monotone"
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartContainer>
    </div>
  );
}

function formatDateLabel(value: unknown) {
  if (typeof value !== "string") return "";
  return dateFormatter.format(new Date(`${value}T00:00:00Z`));
}

function TimelineSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-4 sm:p-5">
      <h2 className="font-semibold tracking-tight">Perguntas ao longo do período</h2>
      <Skeleton className="mt-1 h-5 w-64" />
      <Skeleton className="mt-5 h-[20rem] w-full" />
    </div>
  );
}

function TimelineError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-xl border p-6 text-center">
      <h2 className="font-medium">Não foi possível carregar a evolução</h2>
      <p className="text-sm text-muted-foreground">
        Tente novamente para atualizar as perguntas do período.
      </p>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

function TimelineEmpty() {
  return (
    <div className="flex min-h-[25rem] flex-col items-center justify-center gap-2 rounded-xl border p-6 text-center">
      <h2 className="font-medium">Nenhuma pergunta no período</h2>
      <p className="text-sm text-muted-foreground">
        A evolução aparecerá aqui quando houver perguntas.
      </p>
    </div>
  );
}
