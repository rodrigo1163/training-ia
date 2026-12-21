import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";

import { ButtonSpinner } from "@/components/button-spinner";
import { toast } from "@training-ia/ui/components/ui/toast";
import { Button } from "@training-ia/ui/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@training-ia/ui/components/ui/field";
import { Slider } from "@training-ia/ui/components/ui/slider";

import {
  botMessageLimitSchema,
  MAX_CHAT_MESSAGE_LIMIT,
  type BotMessageLimitFormValues,
} from "./form-utils";

type BotMessageLimitFormProps = {
  defaultSliderValue: number;
  description: string;
  fieldId: string;
  isSaving: boolean;
  label: string;
  onSave: (value: number | null) => Promise<void>;
  value: number | null;
};

export function BotMessageLimitForm({
  defaultSliderValue,
  description,
  fieldId,
  isSaving,
  label,
  onSave,
  value,
}: BotMessageLimitFormProps) {
  const form = useForm<BotMessageLimitFormValues>({
    defaultValues: { value },
    mode: "onChange",
    resolver: zodResolver(botMessageLimitSchema),
  });

  useEffect(() => {
    if (!form.formState.isDirty) {
      form.reset({ value });
    }
  }, [form, value]);

  async function onSubmit(values: BotMessageLimitFormValues) {
    if (isSaving) return;

    try {
      await onSave(values.value);
      form.reset(values);
      toast.add({
        title: "Limite salvo com sucesso.",
        type: "success",
      });
    } catch (error) {
      toast.add({
        title:
          error instanceof Error
            ? error.message
            : "Não foi possível salvar o limite do bot.",
        type: "error",
      });
    }
  }

  return (
    <form
      className="rounded-md border bg-background p-4"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <Controller
        control={form.control}
        name="value"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
              <span className="text-xs font-medium tabular-nums text-muted-foreground">
                {field.value === null
                  ? "Ilimitado"
                  : field.value.toLocaleString()}
              </span>
            </div>
            <Slider
              aria-invalid={fieldState.invalid}
              aria-label={label}
              disabled={isSaving}
              id={fieldId}
              max={MAX_CHAT_MESSAGE_LIMIT}
              min={1}
              onBlur={field.onBlur}
              onValueChange={([nextValue]) => {
                if (nextValue !== undefined) field.onChange(nextValue);
              }}
              ref={field.ref}
              step={1}
              value={[field.value ?? defaultSliderValue]}
            />
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs text-muted-foreground">{description}</p>
              {field.value !== null && (
                <Button
                  className="-mt-1"
                  disabled={isSaving}
                  onClick={() => field.onChange(null)}
                  size="xs"
                  type="button"
                  variant="ghost"
                >
                  Ilimitado
                </Button>
              )}
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="mt-4 flex justify-end">
        <Button
          disabled={
            isSaving || !form.formState.isDirty || !form.formState.isValid
          }
          type="submit"
        >
          {isSaving ? "Salvando..." : "Salvar alterações"}
          {isSaving && <ButtonSpinner />}
        </Button>
      </div>
    </form>
  );
}
