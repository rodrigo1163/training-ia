import { getRouteApi } from "@tanstack/react-router";

import { ChartContainer } from "@training-ia/ui/components/ui/chart";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@training-ia/ui/components/ui/tooltip";
import { Button } from "@training-ia/ui/components/ui/button";
import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

import type { BotAnalyticsHeatmapCell } from "@/api/bots/bot-analytics-types";
import { getAnalyticsPeriod, getBrowserTimezone } from "../../-helpers/bot-analytics";
import { useBotQuestionHeatmapQuery } from "../../-hooks/use-bot-question-heatmap";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

const weekdayLabels = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
] as const;

export function BotAnalyticsHeatmap() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from, to } = botDetailsRouteApi.useSearch();
  const query = useBotQuestionHeatmapQuery(orgSlug, botSlug, {
    ...getAnalyticsPeriod(from, to),
    timezone: getBrowserTimezone(),
  });

  if (query.isPending) return <QuestionHeatmapSkeleton />;
  if (query.isError) {
    return <QuestionHeatmapError onRetry={() => void query.refetch()} />;
  }
  if (query.data.questionHeatmap.every((cell) => cell.count === 0)) {
    return <QuestionHeatmapEmpty />;
  }

  return <QuestionHeatmapChart cells={query.data.questionHeatmap} />;
}

function QuestionHeatmapChart({ cells }: { cells: BotAnalyticsHeatmapCell[] }) {
  const cellByPosition = new Map(
    cells.map((cell) => [`${cell.weekday}:${cell.hour}`, cell]),
  );
  const maxCount = Math.max(...cells.map((cell) => cell.count), 0);

  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5">
      <div>
        <h2 className="font-medium">Perguntas por dia e horário</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Veja em quais horários os usuários mais enviam perguntas.
        </p>
      </div>
      <ChartContainer
        className="mt-5 h-auto min-h-0 w-full overflow-x-auto aspect-auto"
        config={{ heatmap: { label: "Perguntas", color: "var(--primary)" } }}
      >
        <TooltipProvider>
          <div className="min-w-[48rem]">
            <div className="grid grid-cols-[4.5rem_repeat(24,minmax(1rem,1fr))] gap-1 text-[10px] text-muted-foreground">
              <span aria-hidden="true" />
              {Array.from({ length: 24 }, (_, hour) => (
                <span className="text-center" key={hour}>
                  {hour}
                </span>
              ))}
            </div>
            <div className="mt-1 grid gap-1">
              {weekdayLabels.map((weekdayLabel, weekday) => (
                <div
                  className="grid grid-cols-[4.5rem_repeat(24,minmax(1rem,1fr))] gap-1"
                  key={weekdayLabel}
                >
                  <span className="flex items-center text-xs text-muted-foreground">
                    {weekdayLabel}
                  </span>
                  {Array.from({ length: 24 }, (_, hour) => {
                    const cell = cellByPosition.get(`${weekday}:${hour}`) ?? {
                      weekday: weekday as 0 | 1 | 2 | 3 | 4 | 5 | 6,
                      hour,
                      count: 0,
                    };
                    const intensity =
                      maxCount === 0 ? 0 : cell.count / maxCount;

                    return (
                      <Tooltip key={`${weekdayLabel}-${hour}`}>
                        <TooltipTrigger asChild>
                          <button
                            aria-label={`${weekdayLabel}, ${hour} horas: ${cell.count} ${cell.count === 1 ? "pergunta" : "perguntas"}`}
                            className={`h-6 rounded-sm border border-transparent transition-colors hover:border-primary focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring ${cell.count > 0 ? "bg-primary" : "bg-muted"}`}
                            style={{
                              opacity: cell.count > 0 ? 0.2 + intensity * 0.8 : 1,
                            }}
                            type="button"
                          />
                        </TooltipTrigger>
                        <TooltipContent>
                          {weekdayLabel}, {String(hour).padStart(2, "0")}h: {cell.count}{" "}
                          {cell.count === 1 ? "pergunta" : "perguntas"}
                        </TooltipContent>
                      </Tooltip>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </TooltipProvider>
      </ChartContainer>
    </div>
  );
}

function QuestionHeatmapSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5">
      <h2 className="font-medium">Perguntas por dia e horário</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Veja em quais horários os usuários mais enviam perguntas.
      </p>
      <div className="mt-5 space-y-2">
        {Array.from({ length: 7 }, (_, row) => (
          <div className="grid grid-cols-12 gap-1" key={row}>
            {Array.from({ length: 12 }, (_, column) => (
              <Skeleton className="h-6 rounded-sm" key={column} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function QuestionHeatmapError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-lg border p-6 text-center">
      <h2 className="font-medium">Não foi possível carregar o heatmap</h2>
      <p className="text-sm text-muted-foreground">
        Tente novamente para atualizar as perguntas deste período.
      </p>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

function QuestionHeatmapEmpty() {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-2 rounded-lg border p-6 text-center">
      <h2 className="font-medium">Nenhuma pergunta no período</h2>
      <p className="text-sm text-muted-foreground">
        O heatmap aparecerá aqui quando os usuários enviarem perguntas.
      </p>
    </div>
  );
}
