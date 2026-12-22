import { getRouteApi } from "@tanstack/react-router";
import { Switch } from "@/components/animate-ui/components/base/switch";
import { useEditKnowledgeDescriptionSettingMutation } from "@/hooks/use-bots";
import { toast } from "@training-ia/ui/components/ui/toast";

const routeApi = getRouteApi("/(private)/org/$orgSlug/bots/$botSlug");

export function KnowledgeDescriptionSetting({ enabled }: { enabled: boolean }) {
  const { orgSlug, botSlug } = routeApi.useParams();
  const mutation = useEditKnowledgeDescriptionSettingMutation(orgSlug, botSlug);
  return (
    <section className="rounded-lg border p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-medium">Atualizar descrição automaticamente</h3>
          <p className="text-sm text-muted-foreground">
            {enabled
              ? "A descrição pode ser substituída após mudanças na base. A atualização pode demorar."
              : "Mudanças nos documentos não atualizarão a descrição."}
          </p>
        </div>
        <Switch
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
      {mutation.isPending ? (
        <p className="mt-2 text-sm text-muted-foreground">Salvando…</p>
      ) : null}
    </section>
  );
}
