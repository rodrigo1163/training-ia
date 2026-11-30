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

import type { InstructionsFormValues } from "./form-utils";

type BotInstructionsSectionProps = {
  form: UseFormReturn<InstructionsFormValues>;
  isSaving: boolean;
  onSubmit: (values: InstructionsFormValues) => void;
};

export function BotInstructionsSection({
  form,
  isSaving,
  onSubmit,
}: BotInstructionsSectionProps) {
  return (
    <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
      <section className="rounded-lg border bg-card p-6">
        <div>
          <h3 className="font-medium">Instruções do bot</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Ajuste as instruções principais usadas pelo bot ao gerar respostas.
          </p>
        </div>

        <div className="mt-6 min-w-0">
          <Controller
            control={form.control}
            name="systemMessage"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Mensagem do sistema</FieldLabel>
                <DocumentTextEditor
                  ariaLabel="Mensagem do sistema do bot"
                  className="mb-0 h-80"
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
