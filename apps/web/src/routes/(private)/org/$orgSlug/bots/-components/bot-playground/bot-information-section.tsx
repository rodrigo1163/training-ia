import type { UseFormReturn } from "react-hook-form";
import { Controller } from "react-hook-form";

import { ButtonSpinner } from "@/components/button-spinner";
import { DocumentTextEditor } from "../document-text-editor";
import { Button } from "@training-ia/ui/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@training-ia/ui/components/ui/field";
import { Input } from "@training-ia/ui/components/ui/input";
import { KnowledgeDescriptionSetting } from "./knowledge-description-setting";

import type { InformationFormValues } from "./form-utils";
import { KnowledgeDescriptionStatusMessage } from "../knowledge-description-status";
import type { KnowledgeDescriptionStatus } from "@/api/bots/types";

type BotInformationSectionProps = {
  form: UseFormReturn<InformationFormValues>;
  isSaving: boolean;
  onSubmit: (values: InformationFormValues) => void;
  descriptionManaged: boolean;
  descriptionStatus: KnowledgeDescriptionStatus;
};

export function BotInformationSection({
  form,
  isSaving,
  onSubmit,
  descriptionManaged,
  descriptionStatus,
}: BotInformationSectionProps) {
  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <section className="rounded-lg border bg-card p-6">
        <div>
          <h3 className="font-medium">Informações do bot</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie o nome e a descrição usados para identificar este bot.
          </p>
        </div>

        <div className="mt-6 flex min-w-0 flex-col gap-5">
          <Controller
            control={form.control}
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Nome</FieldLabel>
                <Input
                  {...field}
                  aria-invalid={fieldState.invalid}
                  disabled={isSaving}
                  id={field.name}
                  placeholder="Ex.: Atendimento"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            control={form.control}
            name="description"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Descrição</FieldLabel>
                <KnowledgeDescriptionStatusMessage status={descriptionStatus} />
                <p className="text-sm text-muted-foreground">
                  {descriptionManaged
                    ? "Gerenciada pela base de conhecimento e sujeita a atualização automática."
                    : "Descrição do bot."}
                </p>
                <DocumentTextEditor
                  ariaLabel="Bot description"
                  className="mb-0 h-64"
                  hasEmptyTextError={false}
                  isSaving={isSaving}
                  markdown={field.value}
                  onChange={field.onChange}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <KnowledgeDescriptionSetting enabled={descriptionManaged} />
        </div>
        <div className="mt-6 flex justify-end">
          <Button disabled={isSaving || !form.formState.isDirty} type="submit">
            {isSaving ? "Salvando..." : "Salvar alterações"}
            {isSaving && <ButtonSpinner />}
          </Button>
        </div>
      </section>
    </form>
  );
}
