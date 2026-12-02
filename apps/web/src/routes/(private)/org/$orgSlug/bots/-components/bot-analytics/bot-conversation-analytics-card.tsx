import { getRouteApi } from "@tanstack/react-router";
import { MessageCircleIcon } from "lucide-react";

import { getBrowserTimezone } from "../../-helpers/bot-analytics";
import { getAnalyticsPeriod } from "../../-helpers/bot-analytics";
import { useBotConversationAnalyticsQuery } from "../../-hooks/use-bot-conversation-analytics";

import { Button } from "@training-ia/ui/components/ui/button";
import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

export function BotConversationAnalyticsCard() {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const { from, to } = botDetailsRouteApi.useSearch();
  const query = useBotConversationAnalyticsQuery(orgSlug, botSlug, {
    ...getAnalyticsPeriod(from, to),
    timezone: getBrowserTimezone(),
  });

  if (query.isPending) return <ConversationAnalyticsSkeleton />;
  if (query.isError) {
    return (
      <ConversationAnalyticsError onRetry={() => void query.refetch()} />
    );
  }
  if (query.data.conversationCount === 0) {
    return <ConversationAnalyticsEmpty />;
  }

  return <ConversationAnalyticsValue count={query.data.conversationCount} />;
}

function ConversationAnalyticsValue({ count }: { count: number }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          Conversas iniciadas
        </span>
        <span className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
          <MessageCircleIcon aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">{count}</p>
    </div>
  );
}

function ConversationAnalyticsSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          Conversas iniciadas
        </span>
        <Skeleton className="size-9 rounded-md" />
      </div>
      <Skeleton className="mt-3 h-8 w-16" />
    </div>
  );
}

function ConversationAnalyticsError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-lg border p-4 text-center">
      <span className="text-sm text-muted-foreground">
        Não foi possível carregar as conversas iniciadas.
      </span>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}

function ConversationAnalyticsEmpty() {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">
          Conversas iniciadas
        </span>
        <span className="flex size-9 items-center justify-center rounded-md bg-muted text-muted-foreground">
          <MessageCircleIcon aria-hidden="true" className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-semibold tabular-nums">0</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Nenhuma conversa no período.
      </p>
    </div>
  );
}
