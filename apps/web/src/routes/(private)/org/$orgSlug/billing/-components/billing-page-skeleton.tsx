import { Button } from '@training-ia/ui/components/ui/button';
import { Skeleton } from '@training-ia/ui/components/ui/skeleton';

export function BillingPageSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl py-4">
      <header>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Organização
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Billing</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Gerencie seu plano, uso e assinatura.
        </p>
      </header>
      <section className="mt-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Planos</h2>
          <Button disabled type="button" variant="outline">
            Alternar período
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }, (_, index) => (
            <div className="rounded-xl border border-border bg-card p-5" key={index}>
              <Skeleton className="h-6 w-28" />
              <Skeleton className="mt-4 h-10 w-36" />
              <Skeleton className="mt-6 h-4 w-full" />
              <Skeleton className="mt-3 h-4 w-4/5" />
              <Skeleton className="mt-8 h-10 w-full" />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
