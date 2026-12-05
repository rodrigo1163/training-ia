import { Skeleton } from "@training-ia/ui/components/ui/skeleton";

const usageLabels = ["respostas", "bot", "fontes"];

export function SubscriptionSummarySkeleton() {
  return (
    <section
      aria-label="Carregando resumo da assinatura"
      className="rounded-xl border border-sidebar-border bg-background p-4"
    >
      <Skeleton className="h-4 w-28" />
      <div className="mt-3 space-y-3">
        {usageLabels.map((label) => (
          <div className="space-y-1" key={label}>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">{label}</span>
              <Skeleton className="h-3 w-12" />
            </div>
            <Skeleton className="h-2 w-full rounded-full" />
          </div>
        ))}
      </div>
    </section>
  );
}
