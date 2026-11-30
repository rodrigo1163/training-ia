import { AlertCircleIcon, ImagePlusIcon, UploadIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { ButtonSpinner } from "@/components/button-spinner";
import { UserAvatar } from "@/components/user-avatar";
import { useFileUpload } from "@/hooks/use-file-upload";
import type { FileWithPreview } from "@/types/file-upload";
import { toast } from "@training-ia/ui/components/ui/toast";
import { useUploadAccountAvatarMutation } from "../../-hooks/use-account-settings";
import { AvatarCropDialog } from "./avatar-crop-dialog";

const AVATAR_ACCEPT = "image/png,image/jpeg,image/webp";

type ProfileSectionProps = {
  image?: string | null;
  name: string;
};

export function ProfileSection({ image, name }: ProfileSectionProps) {
  const [avatarUrl, setAvatarUrl] = useState(image ?? null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const uploadAvatarMutation = useUploadAccountAvatarMutation();

  useEffect(() => {
    setAvatarUrl(image ?? null);
  }, [image]);

  const handleFilesAdded = useCallback((addedFiles: FileWithPreview[]) => {
    const selectedFile = addedFiles[0]?.file;
    if (selectedFile instanceof File) {
      setSelectedFile(selectedFile);
    }
  }, []);

  const [
    { errors, isDragging },
    {
      clearFiles,
      getInputProps,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
    },
  ] = useFileUpload({
    accept: AVATAR_ACCEPT,
    maxFiles: 1,
    maxSize: 2 * 1024 * 1024,
    multiple: false,
    onFilesAdded: handleFilesAdded,
  });

  const isBusy = uploadAvatarMutation.isPending || selectedFile !== null;

  function clearSelection() {
    clearFiles();
    setSelectedFile(null);
  }

  function handleCroppedAvatar(file: File) {
    clearSelection();
    uploadAvatarMutation.mutate(file, {
      onSuccess: (result) => {
        setAvatarUrl(result.imageUrl);
        toast.add({ title: "Avatar atualizado.", type: "success" });
      },
      onError: (error) => {
        toast.add({ title: error.message, type: "error" });
      },
    });
  }

  function handleAvatarKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (!isBusy) openFileDialog();
  }

  return (
    <section className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
      <div className="mb-6">
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <ImagePlusIcon className="size-4 text-muted-foreground" />
          Perfil
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Atualize o avatar do seu perfil.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative size-20 shrink-0">
          <div
            aria-describedby="profile-avatar-upload-help"
            aria-disabled={isBusy}
            aria-label="Alterar avatar do perfil"
            className="group relative size-full cursor-pointer rounded-full outline-none ring-1 ring-border transition focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:cursor-wait aria-disabled:opacity-60 data-[dragging=true]:ring-4 data-[dragging=true]:ring-primary"
            data-dragging={isDragging || undefined}
            onClick={() => {
              if (!isBusy) openFileDialog();
            }}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onKeyDown={handleAvatarKeyDown}
            role="button"
            tabIndex={isBusy ? -1 : 0}
          >
            <UserAvatar
              className="size-full text-xl"
              image={avatarUrl}
              name={name}
            />
            <span
              aria-hidden="true"
              className={`absolute inset-0 flex items-center justify-center rounded-full bg-black/55 text-white transition-opacity ${
                isDragging || uploadAvatarMutation.isPending
                  ? "opacity-100"
                  : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
              }`}
            >
              {uploadAvatarMutation.isPending ? (
                <ButtonSpinner />
              ) : (
                <UploadIcon className="size-5" />
              )}
            </span>
          </div>
        </div>
        <div>
          <p className="text-sm font-medium">Avatar do perfil</p>
          <p
            className="mt-1 text-xs text-muted-foreground"
            id="profile-avatar-upload-help"
          >
            Clique no avatar ou arraste uma imagem sobre ele para alterá-lo.
            PNG, JPG ou WebP de até 2 MB.
          </p>
        </div>

        <input
          {...getInputProps({
            "aria-label": "Enviar avatar do perfil",
            className: "sr-only",
            disabled: isBusy,
          })}
        />
      </div>

      {errors.length > 0 && (
        <div
          className="mt-2 flex items-center gap-1 text-xs text-destructive"
          role="alert"
        >
          <AlertCircleIcon className="size-3 shrink-0" />
          <span>{errors[0]}</span>
        </div>
      )}

      <AvatarCropDialog
        file={selectedFile}
        onCropped={handleCroppedAvatar}
        onOpenChange={(open) => {
          if (!open) clearSelection();
        }}
        open={selectedFile !== null}
      />
    </section>
  );
}
