import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";
import { GlobeIcon } from "lucide-react";

import { ButtonSpinner } from "@/components/button-spinner";
import { isValidWebsiteUrl } from "../-helpers/validation";
import { useUploadWebsiteMutation } from "@/hooks/use-upload";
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
import { Input } from "@training-ia/ui/components/ui/input";
import { toast } from "@training-ia/ui/components/ui/toast";

const botDetailsRouteApi = getRouteApi(
  "/(private)/org/$orgSlug/bots/$botSlug",
);

export function WebsiteUpload({
  open: controlledOpen,
  onOpenChange,
  hideTrigger = false,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hideTrigger?: boolean;
}) {
  const { orgSlug, botSlug } = botDetailsRouteApi.useParams();
  const [internalOpen, setInternalOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const open = controlledOpen ?? internalOpen;

  function setDialogOpen(nextOpen: boolean) {
    if (controlledOpen === undefined) setInternalOpen(nextOpen);
    onOpenChange?.(nextOpen);
  }

  const mutation = useUploadWebsiteMutation(orgSlug, botSlug);

  function handleSubmit() {
    if (!isValidWebsiteUrl(url)) {
      setValidationError(
        "Digite uma URL válida começando com http:// ou https://.",
      );
      return;
    }

    setValidationError(null);
    mutation.mutate(url.trim(), {
      onError: (error) => toast.add({ title: error.message, type: "error" }),
      onSuccess: () => {
        toast.add({ title: "Site extraído com sucesso.", type: "success" });
        setUrl("");
        setValidationError(null);
        setDialogOpen(false);
      },
    });
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && mutation.isPending) return;
    setDialogOpen(nextOpen);
    if (!nextOpen) {
      setUrl("");
      setValidationError(null);
    }
  }

  return (
    <Dialog onOpenChange={handleOpenChange} open={open}>
      {!hideTrigger && (
        <DialogTrigger asChild>
          <Button type="button" variant="outline">
            <GlobeIcon className="size-4 opacity-60" />
            Enviar site
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Enviar site</DialogTitle>
          <DialogDescription>
            Digite a URL do site para extrair o conteúdo textual da página.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" htmlFor="website-url">
            URL do site
          </label>
          <Input
            aria-invalid={validationError ? true : undefined}
            autoFocus
            disabled={mutation.isPending}
            id="website-url"
            onChange={(event) => {
              setUrl(event.target.value);
              if (validationError) setValidationError(null);
            }}
            placeholder="https://exemplo.com"
            type="url"
            value={url}
          />
          {validationError && (
            <p className="text-sm text-destructive" role="alert">
              {validationError}
            </p>
          )}
        </div>
        <DialogFooter>
          <Button
            disabled={!url.trim() || mutation.isPending}
            onClick={handleSubmit}
            type="button"
          >
            {mutation.isPending ? "Extraindo..." : "Extrair site"}
            {mutation.isPending && <ButtonSpinner />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
