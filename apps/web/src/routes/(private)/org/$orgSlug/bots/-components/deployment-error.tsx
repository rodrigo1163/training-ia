import { Button } from "@training-ia/ui/components/ui/button";

type DeploymentErrorProps = {
  onOpenEmbed?: () => void | Promise<void>;
  onRetry: () => void | Promise<unknown>;
};

export function DeploymentError({
  onOpenEmbed,
  onRetry,
}: DeploymentErrorProps) {
  return (
    <div className="flex min-h-[32rem] w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed px-6 text-center">
      <h2 className="font-medium">Não foi possível carregar a publicação</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        Não foi possível carregar as configurações de publicação do bot. Tente novamente.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button onClick={() => void onRetry()} size="sm" type="button">
          Tentar novamente
        </Button>
        {onOpenEmbed && (
          <Button
            onClick={() => void onOpenEmbed()}
            size="sm"
            type="button"
            variant="outline"
          >
            Abrir incorporação
          </Button>
        )}
      </div>
    </div>
  );
}
