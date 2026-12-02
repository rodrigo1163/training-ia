import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

function HeatmapSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-4 sm:p-5">
      <Skeleton className="h-5 w-56" />
      <Skeleton className="mt-2 h-4 w-80 max-w-full" />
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

export function BotAnalyticsSkeleton() {
  return (
    <div aria-label="Carregando análises" className="space-y-4">
      <div className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-medium">Período</h2>
          <p className="text-sm text-muted-foreground">
            Selecione o intervalo usado para calcular as métricas.
          </p>
        </div>
        <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-2">
          <div className="grid gap-2">
            <span className="text-sm font-medium">Data inicial</span>
            <Skeleton className="h-9 w-full sm:w-40" />
          </div>
          <div className="grid gap-2">
            <span className="text-sm font-medium">Data final</span>
            <Skeleton className="h-9 w-full sm:w-40" />
          </div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }, (_, index) => (
          <div className="rounded-lg border bg-card p-4" key={index}>
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="size-9 rounded-md" />
            </div>
            <Skeleton className="mt-3 h-8 w-16" />
          </div>
        ))}
      </div>
      <HeatmapSkeleton />
    </div>
  );
}
