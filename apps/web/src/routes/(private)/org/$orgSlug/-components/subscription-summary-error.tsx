import { Button } from "@training-ia/ui/components/ui/button";

export function SubscriptionSummaryError({ onRetry }: { onRetry: () => void }) {
  return (
    <section
      aria-label="Resumo da assinatura"
      className="rounded-xl border border-sidebar-border bg-background p-3"
    >
      <p className="text-xs font-medium">Sua assinatura</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Não foi possível carregar o resumo.
      </p>
      <Button
        className="mt-2 h-7 px-2 text-xs"
        onClick={onRetry}
        size="sm"
        type="button"
        variant="outline"
      >
        Tentar novamente
      </Button>
    </section>
  );
}
