import { Skeleton } from "@training-ia/ui/components/ui/skeleton";
import { Button } from "@training-ia/ui/components/ui/button";

export function DeploymentSkeleton({
  variant,
}: {
  variant: "chat" | "embed";
}) {
  if (variant === "chat") {
    return (
      <div
        aria-label="Carregando publicação"
        className="flex min-h-[32rem] w-full min-w-0 flex-col items-center justify-center gap-4 rounded-lg border bg-card p-4"
      >
        <Skeleton className="h-10 w-10 rounded-full" />
        <Skeleton className="h-4 w-48 max-w-full" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
    );
  }

  return (
    <div
      aria-label="Carregando publicação"
      className="w-full max-w-none space-y-6"
    >
      <section className="rounded-lg border bg-card p-6">
        <h3 className="font-medium">Origens permitidas</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Define which websites can load and use this bot.
        </p>

        <div className="mt-6 space-y-3">
          <div className="space-y-2">
            <span className="text-sm font-medium text-muted-foreground">
              Origem permitida
            </span>
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
          <p className="text-xs text-muted-foreground">
            Digite uma origem HTTP(S) por campo.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button disabled type="button" variant="outline">
              Adicionar origem
            </Button>
            <Button disabled type="button">
              Publicar bot
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-lg border bg-card p-6">
        <h3 className="font-medium">Status da publicação</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Controle a disponibilidade do bot em sites autorizados.
        </p>
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-4 w-64 max-w-full" />
          </div>
          <Button disabled type="button" variant="outline">
            Alterar status
          </Button>
        </div>
      </section>

      <section className="rounded-lg border bg-card p-6">
        <h3 className="font-medium">Instalação do widget</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Adicione o chatbot ao código da sua aplicação cliente.
        </p>
        <div className="mt-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            Cole este script antes da tag de fechamento do body.
          </p>
          <Skeleton className="h-32 w-full rounded-md" />
        </div>
      </section>
    </div>
  );
}
