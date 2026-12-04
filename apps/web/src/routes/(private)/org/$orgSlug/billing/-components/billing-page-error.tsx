import { CircleAlertIcon } from 'lucide-react';

import { Button } from '@training-ia/ui/components/ui/button';

export function BillingPageError({ onRetry }: { onRetry: () => void }) {
  return (
    <main className="mx-auto flex min-h-80 w-full max-w-3xl items-center justify-center py-4">
      <section className="w-full rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        <CircleAlertIcon
          aria-hidden="true"
          className="mx-auto size-10 text-destructive"
        />
        <h1 className="mt-4 text-lg font-semibold">
          Não foi possível carregar o billing
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tente novamente em alguns instantes.
        </p>
        <Button className="mt-6" onClick={onRetry} type="button" variant="outline">
          Tentar novamente
        </Button>
      </section>
    </main>
  );
}
