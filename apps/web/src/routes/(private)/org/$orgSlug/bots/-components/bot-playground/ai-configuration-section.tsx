import { Controller } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";

import { ButtonSpinner } from "@/components/button-spinner";
import {
  DEFAULT_CHAT_MODEL_ID,
  getChatModelDefinition,
} from "@training-ia/contracts";
import { Button } from "@training-ia/ui/components/ui/button";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@training-ia/ui/components/ui/field";
import { Checkbox } from "@training-ia/ui/components/ui/checkbox";
import { Slider } from "@training-ia/ui/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@training-ia/ui/components/ui/select";

import {
  chatModelDefinitions,
  MAX_CHAT_MESSAGE_LIMIT,
  type ChatConfigFormValues,
} from "./form-utils";

type AiConfigurationSectionProps = {
  form: UseFormReturn<ChatConfigFormValues>;
  isSaving: boolean;
  primaryModelDefinition: NonNullable<
    ReturnType<typeof getChatModelDefinition>
  >;
  suggestionsModel: ReturnType<typeof getChatModelDefinition>;
};

export function AiConfigurationSection({
  form,
  isSaving,
  primaryModelDefinition,
  suggestionsModel,
}: AiConfigurationSectionProps) {
  return (
    <section className="mt-6 rounded-lg border bg-card p-6">
      <div>
        <h3 className="font-medium">Configuração de IA</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Configure o modelo e os parâmetros de geração usados por este bot.
          As alterações são salvas quando você clica em Salvar alterações.
        </p>
      </div>

      <div className="mt-6 grid min-w-0 gap-5 md:grid-cols-2">
        <Controller
          control={form.control}
          name="model"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Modelo</FieldLabel>
              <Select
                disabled={isSaving}
                onValueChange={(value) => {
                  if (value === DEFAULT_CHAT_MODEL_ID) {
                    field.onChange(null);
                    return;
                  }

                  const model = getChatModelDefinition(value);
                  if (model?.purpose === "chat") {
                    field.onChange(value);
                  }
                }}
                value={field.value ?? DEFAULT_CHAT_MODEL_ID}
              >
                <SelectTrigger
                  aria-invalid={fieldState.invalid}
                  id={field.name}
                  onBlur={field.onBlur}
                  ref={field.ref}
                >
                  <SelectValue placeholder="Selecione um modelo" />
                </SelectTrigger>
                <SelectContent>
                  {chatModelDefinitions.map((model) => (
                    <SelectItem key={model.id} value={model.id}>
                      {model.label}
                      {model.id === DEFAULT_CHAT_MODEL_ID && " (default)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                The default option is stored as null in the configuration.
              </p>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="temperature"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-center justify-between gap-3">
              <FieldLabel htmlFor={field.name}>Temperatura</FieldLabel>
                <span className="text-xs font-medium tabular-nums text-muted-foreground">
                  {field.value === null
                    ? "Model default"
                    : field.value.toFixed(1)}
                </span>
              </div>
              <Slider
                aria-invalid={fieldState.invalid}
                aria-label="Temperatura"
                disabled={
                  isSaving || !primaryModelDefinition.supportsTemperature
                }
                id={field.name}
                max={2}
                min={0}
                onBlur={field.onBlur}
                onValueChange={([value]) => {
                  if (value !== undefined) field.onChange(value);
                }}
                ref={field.ref}
                step={0.1}
                value={[field.value ?? 1]}
              />
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Opcional. Arraste para escolher um valor de 0 a 2.
                </p>
                {field.value !== null && (
                  <Button
                    className="-mt-1"
                    disabled={isSaving}
                    onClick={() => field.onChange(null)}
                    size="xs"
                    type="button"
                    variant="ghost"
                  >
                    Use model default
                  </Button>
                )}
              </div>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="maxTokens"
          render={({ field, fieldState }) => {
            const maxTokensLimit = Math.min(
              primaryModelDefinition.maxTokens ?? 200_000,
              200_000,
            );

            return (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between gap-3">
                  <FieldLabel htmlFor={field.name}>Máximo de tokens</FieldLabel>
                  <span className="text-xs font-medium tabular-nums text-muted-foreground">
                    {field.value === null
                      ? "Model default"
                      : field.value.toLocaleString()}
                  </span>
                </div>
                <Slider
                  aria-invalid={fieldState.invalid}
                  aria-label="Máximo de tokens"
                  disabled={
                    isSaving || !primaryModelDefinition.supportsMaxTokens
                  }
                  id={field.name}
                  max={maxTokensLimit}
                  min={1}
                  onBlur={field.onBlur}
                  onValueChange={([value]) => {
                    if (value !== undefined) field.onChange(value);
                  }}
                  ref={field.ref}
                  step={maxTokensLimit >= 1_000 ? 100 : 1}
                  value={[field.value ?? Math.min(maxTokensLimit, 1_000)]}
                />
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    Opcional. Arraste para definir até{" "}
                    {maxTokensLimit.toLocaleString()} tokens.
                  </p>
                  {field.value !== null && (
                    <Button
                      className="-mt-1"
                      disabled={isSaving}
                      onClick={() => field.onChange(null)}
                      size="xs"
                      type="button"
                      variant="ghost"
                    >
                      Use model default
                    </Button>
                  )}
                </div>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            );
          }}
        />

        <Controller
          control={form.control}
          name="generateStarterQuestionsAfterResponse"
          render={({ field }) => (
            <div className="space-y-1 md:col-span-2">
              <label
                className="flex items-center gap-2 text-sm"
                htmlFor="generate-starters"
              >
                <Checkbox
                  aria-label="Gerar perguntas iniciais após uma resposta"
                  checked={field.value}
                  disabled={isSaving}
                  id="generate-starters"
                  onCheckedChange={(checked) =>
                    field.onChange(checked === true)
                  }
                />
                Gerar perguntas iniciais após uma resposta
              </label>
              <p className="ml-6 text-xs text-muted-foreground">
                As sugestões usam o modelo {suggestionsModel?.label ?? "configurado"}{" "}
                e continuam sob controle do backend.
              </p>
            </div>
          )}
        />
      </div>

      <div className="mt-6">
        <h4 className="mb-1 text-sm font-medium">Limites de uso</h4>
        <p className="mb-3 text-xs text-muted-foreground">
          Deixe um campo vazio para permitir mensagens ilimitadas. Os valores
          são salvos quando você clica em Salvar alterações.
        </p>
        <div className="grid min-w-0 gap-5 md:grid-cols-2">
          <Controller
            control={form.control}
            name="maxMessagesPerDay"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between gap-3">
                  <FieldLabel htmlFor={field.name}>
                    Máximo de mensagens por dia
                  </FieldLabel>
                  <span className="text-xs font-medium tabular-nums text-muted-foreground">
                    {field.value === null
                      ? "Ilimitado"
                      : field.value.toLocaleString()}
                  </span>
                </div>
                <Slider
                  aria-invalid={fieldState.invalid}
                  aria-label="Máximo de mensagens por dia"
                  disabled={isSaving}
                  id={field.name}
                  max={MAX_CHAT_MESSAGE_LIMIT}
                  min={1}
                  onBlur={field.onBlur}
                  onValueChange={([value]) => {
                    if (value !== undefined) field.onChange(value);
                  }}
                  ref={field.ref}
                  step={1}
                  value={[field.value ?? 100]}
                />
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    Opcional. Arraste para definir um limite diário de até{" "}
                    {MAX_CHAT_MESSAGE_LIMIT.toLocaleString()}.
                  </p>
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
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="maxUserMessagesPerConversation"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center justify-between gap-3">
                  <FieldLabel htmlFor={field.name}>
                    Máximo de mensagens do usuário por conversa
                  </FieldLabel>
                  <span className="text-xs font-medium tabular-nums text-muted-foreground">
                    {field.value === null
                      ? "Ilimitado"
                      : field.value.toLocaleString()}
                  </span>
                </div>
                <Slider
                  aria-invalid={fieldState.invalid}
                  aria-label="Máximo de mensagens do usuário por conversa"
                  disabled={isSaving}
                  id={field.name}
                  max={MAX_CHAT_MESSAGE_LIMIT}
                  min={1}
                  onBlur={field.onBlur}
                  onValueChange={([value]) => {
                    if (value !== undefined) field.onChange(value);
                  }}
                  ref={field.ref}
                  step={1}
                  value={[field.value ?? 10]}
                />
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    Opcional. Arraste para definir um limite por conversa de até{" "}
                    {MAX_CHAT_MESSAGE_LIMIT.toLocaleString()}.
                  </p>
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
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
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
    </section>
  );
}
