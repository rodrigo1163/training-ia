import { Check, LoaderCircle, TriangleAlert } from "lucide-react";
import type { KnowledgeDescriptionStatus } from "@/api/bots/types";

export function KnowledgeDescriptionStatusMessage({
  status,
}: {
  status: KnowledgeDescriptionStatus;
}) {
  if (status === "IDLE") return null;
  if (status === "PROCESSING") {
    return (
      <p
        className="flex items-center gap-2 text-sm text-muted-foreground"
        role="status"
        aria-live="polite"
      >
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
        Atualizando descrição da base de conhecimento…
      </p>
    );
  }
  if (status === "READY") {
    return (
      <p
        className="flex items-center gap-2 text-sm text-emerald-700"
        role="status"
        aria-live="polite"
      >
        <Check aria-hidden="true" className="size-4" /> Descrição atualizada
      </p>
    );
  }
  return (
    <p
      className="flex items-center gap-2 text-sm text-destructive"
      role="status"
      aria-live="polite"
    >
      <TriangleAlert aria-hidden="true" className="size-4" />
      Não foi possível atualizar a descrição. A descrição anterior foi mantida.
    </p>
  );
}
