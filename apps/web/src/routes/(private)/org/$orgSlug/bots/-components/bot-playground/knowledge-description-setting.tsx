import { getRouteApi } from "@tanstack/react-router";
import { Switch } from "@/components/animate-ui/components/base/switch";
import { useEditKnowledgeDescriptionSettingMutation } from "@/hooks/use-bots";
import { toast } from "@training-ia/ui/components/ui/toast";

const routeApi = getRouteApi("/(private)/org/$orgSlug/bots/$botSlug");

export function KnowledgeDescriptionSetting({ enabled }: { enabled: boolean }) {
  const { orgSlug, botSlug } = routeApi.useParams();
  const mutation = useEditKnowledgeDescriptionSettingMutation(orgSlug, botSlug);
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <p className="font-medium">Atualizar descrição automaticamente</p>
        <p className="text-sm text-muted-foreground">
          {enabled
            ? "A descrição pode ser substituída após mudanças na base. A atualização pode demorar."
            : "Mudanças nos documentos não atualizarão a descrição."}
        </p>
        {mutation.isPending ? (
          <p className="text-sm text-muted-foreground">Salvando…</p>
        ) : null}
      </div>
      <Switch
        type="button"
        checked={enabled}
        disabled={mutation.isPending}
        onCheckedChange={(checked) =>
          mutation.mutate(checked, {
            onError: (error) =>
              toast.add({ title: error.message, type: "error" }),
          })
        }
        aria-label="Atualizar descrição automaticamente"
      />
    </div>
  );
}
