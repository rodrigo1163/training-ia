import { Button } from "@training-ia/ui/components/ui/button";

export function ChatHistoryError({
  onRetry,
  message = "Não foi possível carregar o histórico de conversas.",
}: {
  onRetry: () => void;
  message?: string;
}) {
  return (
    <div className="flex min-h-24 flex-col items-center justify-center gap-2 p-4 text-center">
      <span className="text-sm text-muted-foreground">{message}</span>
      <Button onClick={onRetry} size="sm" type="button" variant="outline">
        Tentar novamente
      </Button>
    </div>
  );
}
