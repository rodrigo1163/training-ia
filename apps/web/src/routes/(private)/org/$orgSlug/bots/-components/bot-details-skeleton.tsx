import { Skeleton } from "@training-ia/ui/components/ui/skeleton";
import { Button } from "@training-ia/ui/components/ui/button";
import { Frame } from "@training-ia/ui/components/ui/frame";

import { DeploymentSkeleton } from "./deployment-skeleton";
import { ChatHistorySkeleton } from "./chat-history/component/chat-history-skeleton";
import { BotAnalyticsSkeleton } from "./bot-analytics/bot-analytics-skeleton";

type BotDetailsTab =
  | "data"
  | "embed"
  | "playground"
  | "history"
  | "analytics";

function SkeletonField({
  label,
  className = "h-10 w-full",
}: {
  className?: string;
  label: string;
}) {
  return (
    <div className="space-y-2">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <Skeleton className={className} />
    </div>
  );
}

function DataTabSkeleton() {
  return (
    <div className="@container w-full min-w-0 max-w-full">
      <Frame className="w-full min-w-0 max-w-full overflow-hidden rounded-lg border bg-card p-0">
        <div className="flex flex-col gap-4 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 sm:flex-1 sm:max-w-xs">
              <SkeletonField
                className="h-9 w-full rounded-md"
                label="Pesquisar documentos"
              />
            </div>
          </div>
          <div className="flex w-full items-center justify-start gap-2 sm:w-auto sm:justify-end">
            <div className="flex items-end gap-2">
              <Skeleton
                aria-label="Carregando tamanho da página"
                className="h-9 w-20 rounded-md"
              />
              <Button disabled type="button">
                Adicionar documento
              </Button>
            </div>
          </div>
        </div>
        <div className="hidden min-w-0 @min-[60rem]:block">
          <div className="w-full min-w-[58rem]">
            <div className="grid grid-cols-[2.5rem_minmax(16rem,1fr)_6rem_7rem_8rem] items-center gap-4 border-b px-4 py-3 text-sm font-medium text-muted-foreground">
              <span
                aria-label="Selecionar todos os documentos"
                className="sr-only"
              >
                Selecionar todos os documentos
              </span>
              <Skeleton className="size-4 rounded-sm" />
              <span>Documento</span>
              <span>Tamanho</span>
              <span>Status</span>
              <span className="sr-only">Ações</span>
            </div>
            {Array.from({ length: 5 }, (_, index) => (
              <div
                className="grid grid-cols-[2.5rem_minmax(16rem,1fr)_6rem_7rem_8rem] items-center gap-4 border-b px-4 py-3 last:border-b-0"
                key={index}
              >
                <Skeleton className="size-4 rounded-sm" />
                <div className="flex min-w-0 items-center gap-3">
                  <Skeleton className="size-10 shrink-0 rounded-lg" />
                  <div className="min-w-0 space-y-2">
                    <Skeleton className="h-4 w-44 max-w-full" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
                <Skeleton className="h-4 w-12" />
                <Skeleton className="h-6 w-20 rounded-md" />
                <div className="flex justify-end">
                  <Skeleton className="size-8 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-3 p-4 @min-[40rem]:grid-cols-2 @min-[60rem]:hidden">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="rounded-lg border bg-background p-4" key={index}>
              <div className="flex items-start gap-3">
                <Skeleton className="mt-1 size-4 rounded-sm" />
                <Skeleton className="size-10 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4 max-w-full" />
                  <Skeleton className="h-3 w-20" />
                </div>
                <Skeleton className="size-8 shrink-0 rounded-md" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-3">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-6 w-20 rounded-md" />
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 border-t px-5 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-4 w-40" />
          <div className="flex items-center justify-end gap-1">
            <Button disabled size="sm" type="button" variant="ghost">
              Anterior
            </Button>
            <Button disabled size="sm" type="button" variant="ghost">
              1
            </Button>
            <Button disabled size="sm" type="button" variant="ghost">
              2
            </Button>
            <Button disabled size="sm" type="button" variant="ghost">
              3
            </Button>
            <Button disabled size="sm" type="button" variant="ghost">
              Próxima
            </Button>
          </div>
        </div>
      </Frame>
    </div>
  );
}

function PlaygroundTabSkeleton() {
  return (
    <div className="grid min-w-0 flex-1 grid-cols-1 lg:items-start lg:grid-cols-[minmax(0,1fr)_minmax(24rem,26.5rem)]">
      <div className="min-w-0 space-y-6 lg:pr-3">
        <section className="space-y-5 rounded-lg border p-6">
          <div>
            <h3 className="font-medium">Bot information</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Gerencie o nome e a descrição usados para identificar este bot.
            </p>
          </div>
          <SkeletonField label="Name" />
          <SkeletonField className="h-24 w-full" label="Description" />
          <div className="flex justify-end">
            <Button disabled type="button">
              Salvar alterações
            </Button>
          </div>
        </section>
        <section className="space-y-5 rounded-lg border p-6">
          <div>
            <h3 className="font-medium">Comportamento</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Defina como o bot deve se comunicar e qual idioma usar.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            <SkeletonField label="Personality" />
            <SkeletonField label="Language" />
          </div>
          <div className="flex justify-end">
            <Button disabled type="button">
              Salvar alterações
            </Button>
          </div>
        </section>
        <section className="space-y-5 rounded-lg border p-6">
          <div>
            <h3 className="font-medium">Bot instructions</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Ajuste as instruções principais usadas pelo bot ao gerar
              responses.
            </p>
          </div>
          <SkeletonField className="h-32 w-full" label="System message" />
          <div className="flex justify-end">
            <Button disabled type="button">
              Salvar alterações
            </Button>
          </div>
        </section>
      </div>

      <aside className="min-w-0 lg:sticky lg:top-4 lg:z-10 lg:self-start">
        <div className="min-w-0 lg:min-h-[32rem]">
          <DeploymentSkeleton variant="chat" />
        </div>
      </aside>
    </div>
  );
}

function TabContentSkeleton({ tab }: { tab: BotDetailsTab }) {
  if (tab === "embed") return <DeploymentSkeleton variant="embed" />;
  if (tab === "playground") return <PlaygroundTabSkeleton />;
  if (tab === "history") return <ChatHistorySkeleton />;
  if (tab === "analytics") return <BotAnalyticsSkeleton />;
  return <DataTabSkeleton />;
}

export function BotDetailsSkeleton({ tab }: { tab: BotDetailsTab }) {
  return (
    <div
      aria-label="Carregando detalhes do bot"
      className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 py-4"
    >
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-52" />
        <p className="text-sm text-muted-foreground">
          Configure e monitore este bot.
        </p>
      </div>

      <div className="min-h-0 min-w-0 flex-1 space-y-4">
        <div className="grid h-10 w-full grid-cols-2 gap-1 rounded-md bg-muted p-1 sm:grid-cols-5">
          {(["data", "playground", "embed", "history", "analytics"] as const).map(
            (value) => (
              <span
                className={`flex items-center justify-center rounded-sm px-3 text-sm ${
                  tab === value
                    ? "bg-background font-medium text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
                key={value}
              >
                {value === "data"
                  ? "Data"
                  : value === "playground"
                    ? "Playground"
                    : value === "analytics"
                      ? "Analytics"
                    : value === "embed"
                      ? "Embed"
                      : "Histórico"}
              </span>
            ),
          )}
        </div>
        <TabContentSkeleton tab={tab} />
      </div>
    </div>
  );
}
