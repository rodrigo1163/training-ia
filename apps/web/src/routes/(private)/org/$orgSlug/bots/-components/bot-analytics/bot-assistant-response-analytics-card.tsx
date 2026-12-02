import { getRouteApi } from "@tanstack/react-router";
import { SparklesIcon } from "lucide-react";

import { getAnalyticsPeriod, getBrowserTimezone } from "../../-helpers/bot-analytics";
import { useBotAssistantResponseAnalyticsQuery } from "../../-hooks/use-bot-assistant-response-analytics";

import { Button } from "@training-ia/ui/components/ui/button";
import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

export function BotAssistantResponseAnalyticsCard() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from, to } = botDetailsRouteApi.useSearch();
  const query = useBotAssistantResponseAnalyticsQuery(orgSlug, botSlug, {
    ...getAnalyticsPeriod(from, to),
    timezone: getBrowserTimezone(),
  });

  if (query.isPending) return <AssistantResponseAnalyticsSkeleton />;
  if (query.isError) {
    return (
      <AssistantResponseAnalyticsError onRetry={() => void query.refetch()} />
    );
  }
  if (query.data.assistantResponseCount === 0) {
    return <AssistantResponseAnalyticsEmpty />;
  }

  return (
    <AssistantResponseAnalyticsValue count={query.data.assistantResponseCount} />
  );
}

function AssistantResponseAnalyticsValue({ count }: { count: number }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          Respostas geradas pela IA
        </span>
        <span className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <SparklesIcon aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{count}</p>
    </div>
  );
}

function AssistantResponseAnalyticsSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          Respostas geradas pela IA
        </span>
        <Skeleton className="size-9 rounded-md" />
      </div>
      <Skeleton className="mt-3 h-8 w-16" />
    </div>
  );
}

function AssistantResponseAnalyticsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg border p-4 text-center">
      <span className="text-sm text-muted-foreground">
        Não foi possível carregar as respostas da IA.
      </span>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

function AssistantResponseAnalyticsEmpty() {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          Respostas geradas pela IA
        </span>
        <span className="flex size-9 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <SparklesIcon aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">0</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Nenhuma resposta no período.
      </p>
    </div>
  );
}
