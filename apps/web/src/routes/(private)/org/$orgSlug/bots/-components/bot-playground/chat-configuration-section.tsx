import { Controller } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";

import { ButtonSpinner } from "@/components/button-spinner";
import { Button } from "@training-ia/ui/components/ui/button";
import { Input } from "@training-ia/ui/components/ui/input";
import { Textarea } from "@training-ia/ui/components/ui/textarea";
import { Checkbox } from "@training-ia/ui/components/ui/checkbox";

import {
  CHAT_CONFIG_TEXT_LIMITS,
  type ChatConfigFormValues,
} from "./form-utils";

export function ChatConfigurationSection({
  form,
  isSaving,
}: {
  form: UseFormReturn<ChatConfigFormValues>;
  isSaving: boolean;
}) {
  return (
    <section className="mt-6 rounded-lg border bg-card p-6">
      <div>
        <h3 className="font-medium">Configuração do chat</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          As alterações são salvas quando você clica em Salvar alterações.
        </p>
      </div>

      <div className="mt-6 grid min-w-0 gap-5 md:grid-cols-2">
        <label
          className="space-y-2 text-sm font-medium"
          htmlFor="header-status"
        >
          Status do cabeçalho
          <Input
            {...form.register("headerStatusText")}
            disabled={isSaving}
            id="header-status"
            maxLength={CHAT_CONFIG_TEXT_LIMITS.headerStatusText}
            placeholder="Estamos online"
          />
        </label>
        <label
          className="space-y-2 text-sm font-medium"
          htmlFor="input-placeholder"
        >
          Placeholder da entrada
          <Input
            {...form.register("inputPlaceholder")}
            disabled={isSaving}
            id="input-placeholder"
            maxLength={CHAT_CONFIG_TEXT_LIMITS.inputPlaceholder}
            placeholder="Digite sua mensagem..."
          />
        </label>
        <label className="space-y-2 text-sm font-medium" htmlFor="submit-text">
          Texto do botão de envio
          <Input
            {...form.register("submitButtonText")}
            disabled={isSaving}
            id="submit-text"
            maxLength={CHAT_CONFIG_TEXT_LIMITS.submitButtonText}
            placeholder="Enviar"
          />
        </label>
        <label
          className="space-y-2 text-sm font-medium md:col-span-2"
          htmlFor="initial-message"
        >
          Mensagem inicial
          <Textarea
            {...form.register("initialMessage")}
            disabled={isSaving}
            id="initial-message"
            maxLength={CHAT_CONFIG_TEXT_LIMITS.initialMessage}
            placeholder="Hello! 👋 How can I help you today?"
          />
        </label>
      </div>

      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <Controller
          control={form.control}
          name="showMessageTimestamps"
          render={({ field }) => (
            <label
              className="flex items-center gap-2 text-sm"
              htmlFor="show-timestamps"
            >
              <Checkbox
                checked={field.value}
                disabled={isSaving}
                id="show-timestamps"
                onCheckedChange={(checked) => field.onChange(checked === true)}
              />
              Mostrar horários das mensagens
            </label>
          )}
        />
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
