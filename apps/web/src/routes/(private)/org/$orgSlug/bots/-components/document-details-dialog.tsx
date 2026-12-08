import { useEffect, useState, type ReactNode } from "react";
import {
  ExternalLinkIcon,
  EyeIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import { ButtonSpinner } from "@/components/button-spinner";
import type { FetchDataDetails } from "@/api/bots/types";
import { DocumentDetailsError } from "./document-details-error";
import { DocumentDetailsSkeleton } from "./document-details-skeleton";
import { DocumentStatusBadge } from "./document-status-badge";
import { DocumentTextEditor } from "./document-text-editor";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@training-ia/ui/components/ui/alert-dialog";
import { Button } from "@training-ia/ui/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@training-ia/ui/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@training-ia/ui/components/ui/tabs";

type DocumentDetailsDialogProps = {
  data?: FetchDataDetails;
  error?: Error | null;
  isDeleting: boolean;
  isError: boolean;
  isPending: boolean;
  isUpdating: boolean;
  onDelete: () => void;
  onOpenChange: (open: boolean) => void;
  onRetry: () => void;
  onUpdate: (markdown: string) => void;
  open: boolean;
};

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid grid-cols-[5rem_minmax(0,1fr)] gap-3 border-b px-1 py-2 text-sm last:border-b-0">
      <span className="font-medium text-muted-foreground">{label}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function DocumentDetailsDialog({
  data,
  error,
  isDeleting,
  isError,
  isPending,
  isUpdating,
  onDelete,
  onOpenChange,
  onRetry,
  onUpdate,
  open,
}: DocumentDetailsDialogProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"preview" | "edit">("preview");
  const [editedMarkdown, setEditedMarkdown] = useState("");
  const [hasEmptyTextError, setHasEmptyTextError] = useState(false);

  useEffect(() => {
    if (open) {
      setActiveTab("preview");
    }
  }, [data?.id, open]);

  useEffect(() => {
    if (open && data) {
      setEditedMarkdown(data.markdown);
      setHasEmptyTextError(false);
    }
  }, [data?.id, data?.markdown, open]);

  function handleContentChange(markdown: string) {
    setEditedMarkdown(markdown);
    setHasEmptyTextError(false);
  }

  function handleSave() {
    if (editedMarkdown.trim().length === 0) {
      setHasEmptyTextError(true);
      return;
    }

    onUpdate(editedMarkdown);
  }

  return (
    <Dialog onOpenChange={onOpenChange} open={open}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-4xl gap-0 overflow-hidden p-0 sm:max-h-[calc(100dvh-4rem)] sm:max-w-3xl">
        <div className="p-6 pb-6">
          <DialogHeader>
            <DialogTitle>Fonte</DialogTitle>
            <DialogDescription className="sr-only">
              Detalhes e pré-visualização do documento selecionado.
            </DialogDescription>
          </DialogHeader>

          {isPending ? (
            <DocumentDetailsSkeleton />
          ) : isError ? (
            <DocumentDetailsError error={error} onRetry={onRetry} />
          ) : !data ? (
            <div className="mt-6 flex flex-col items-center gap-3 rounded-lg border p-8 text-center">
              <p className="text-sm text-muted-foreground">
                Este documento não está mais disponível.
              </p>
            </div>
          ) : (
            <>
              <div className="mt-4 border-y">
                <DetailRow label="ID:">
                  <span className="break-all">{data.id}</span>
                </DetailRow>
                <DetailRow label="Título:">
                  <span className="break-words">{data.title}</span>
                </DetailRow>
                {(data.sourceUrl || data.downloadUrl) && (
                  <DetailRow label={data.sourceUrl ? "URL:" : "Arquivo:"}>
                    <a
                      className="inline-flex max-w-full items-center gap-1 break-all text-primary underline-offset-2 hover:underline"
                      href={data.sourceUrl ?? data.downloadUrl ?? undefined}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <span>{data.sourceUrl ?? data.downloadUrl}</span>
                      <ExternalLinkIcon
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                    </a>
                  </DetailRow>
                )}
                <DetailRow label="Status:">
                  <DocumentStatusBadge status={data.status} />
                </DetailRow>
              </div>

              <Tabs
                className="min-h-0"
                onValueChange={(value) =>
                  setActiveTab(value as "preview" | "edit")
                }
                value={activeTab}
              >
                <div className="mt-4 flex items-center justify-between gap-3">
                  <TabsList>
                    <TabsTrigger value="preview">
                      <EyeIcon aria-hidden="true" />
                      Pré-visualizar
                    </TabsTrigger>
                    <TabsTrigger value="edit">
                      <PencilIcon aria-hidden="true" />
                      Editar Markdown
                    </TabsTrigger>
                  </TabsList>
                  <div className="flex items-center gap-2">
                    {activeTab === "edit" && (
                      <Button
                        disabled={
                          editedMarkdown === data.markdown ||
                          isDeleting ||
                          isUpdating
                        }
                        onClick={handleSave}
                        size="sm"
                        type="button"
                      >
                        {isUpdating ? "Salvando..." : "Salvar"}
                        {isUpdating && <ButtonSpinner />}
                      </Button>
                    )}
                    <Button
                      disabled={isDeleting || isUpdating}
                      onClick={() => setIsDeleteDialogOpen(true)}
                      size="sm"
                      type="button"
                      variant="destructive"
                    >
                      {isDeleting ? (
                        "Excluindo..."
                      ) : (
                        <Trash2Icon aria-hidden="true" />
                      )}
                      {isDeleting ? <ButtonSpinner /> : "Excluir"}
                    </Button>
                  </div>
                </div>

                <TabsContent className="mt-3 min-h-0" value="preview">
                  <DocumentTextEditor
                    hasEmptyTextError={false}
                    isSaving={isUpdating}
                    markdown={data.markdown}
                    onChange={handleContentChange}
                    readOnly
                  />
                </TabsContent>

                <TabsContent className="mt-3 min-h-0" value="edit">
                  <DocumentTextEditor
                    hasEmptyTextError={hasEmptyTextError}
                    isSaving={isUpdating}
                    markdown={editedMarkdown}
                    onChange={handleContentChange}
                  />
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </DialogContent>

      <AlertDialog
        onOpenChange={setIsDeleteDialogOpen}
        open={isDeleteDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir documento?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação excluirá permanentemente a fonte &quot;{data?.title}
              &quot;.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting || isUpdating}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting || isUpdating}
              onClick={() => {
                setIsDeleteDialogOpen(false);
                onDelete();
              }}
              variant="destructive"
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
              {isDeleting && <ButtonSpinner />}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
