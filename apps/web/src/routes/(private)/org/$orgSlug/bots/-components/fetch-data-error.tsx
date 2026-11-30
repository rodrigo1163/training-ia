import { Button } from "@training-ia/ui/components/ui/button";

export function FetchDataError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span className="text-sm text-muted-foreground">
        Não foi possível carregar os dados do bot.
      </span>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}
