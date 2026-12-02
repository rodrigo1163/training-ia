import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";
import { FileTextIcon, TypeIcon } from "lucide-react";

import { ButtonSpinner } from "@/components/button-spinner";
import { useUploadFileMutation } from "@/hooks/use-upload";
import { DocumentTextEditor } from "./document-text-editor";
import { Button } from "@training-ia/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@training-ia/ui/components/ui/dialog";
import { toast } from "@training-ia/ui/components/ui/toast";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

export function TextUpload({
  onTrigger,
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: {
  onTrigger?: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const [text, setText] = useState("");
  const mutation = useUploadFileMutation(orgSlug, botSlug);

  function setDialogOpen(nextOpen: boolean) {
    if (controlledOpen === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  async function handleUpload() {
    try {
      await mutation.mutateAsync({
        file: new File([text], "text.txt", { type: "text/plain" }),
      });
      toast.add({ title: "Texto enviado com sucesso.", type: "success" });
      setText("");
      setDialogOpen(false);
    } catch (error) {
      toast.add({
        title: error instanceof Error ? error.message : "Não foi possível enviar o texto.",
        type: "error",
      });
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && mutation.isPending) return;
    setDialogOpen(nextOpen);
    if (!nextOpen) setText("");
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button onClick={onTrigger} type="button" variant="outline">
            <TypeIcon className="size-4 opacity-60" />
            Enviar texto
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="min-h-[520px] max-h-[calc(100dvh-2rem)] max-w-4xl gap-4 overflow-hidden p-6 sm:max-h-[calc(100dvh-4rem)] sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Enviar texto</DialogTitle>
          <DialogDescription>
            Digite ou cole o texto que será usado como dado do bot.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-sm font-medium">
            <FileTextIcon className="size-4 opacity-60" />
            Conteúdo do texto
          </div>
          <DocumentTextEditor
            hasEmptyTextError={false}
            isSaving={mutation.isPending}
            markdown={text}
            onChange={setText}
          />
          {text.length > 0 && (
            <p className="text-right text-xs text-muted-foreground">
              {text.length.toLocaleString("pt-BR")} caracteres
            </p>
          )}
        </div>
        <DialogFooter>
          <Button
            disabled={!text.trim() || mutation.isPending}
            onClick={() => void handleUpload()}
            type="button"
          >
            {mutation.isPending ? "Enviando..." : "Enviar texto"}
            {mutation.isPending && <ButtonSpinner />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
