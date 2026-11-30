import { Controller } from "react-hook-form";
import type { UseFormReturn } from "react-hook-form";

import { ButtonSpinner } from "@/components/button-spinner";
import { Button } from "@training-ia/ui/components/ui/button";
import { ColorPicker } from "@training-ia/ui/components/ui/color-picker";
import {
  Field,
  FieldError,
  FieldLabel,
} from "@training-ia/ui/components/ui/field";
import { Slider } from "@training-ia/ui/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@training-ia/ui/components/ui/select";

import {
  CHAT_STYLE_LIMITS,
  chatShadowOptions,
  floatingPositionOptions,
  type ChatConfigFormValues,
} from "./form-utils";
import type { ChatColorPalette, ChatTheme } from "@training-ia/contracts";

type PaletteColorField = keyof ChatColorPalette;
type PaletteColorPath = `style.colors.${ChatTheme}.${PaletteColorField}`;

const shadowLabels: Record<(typeof chatShadowOptions)[number], string> = {
  none: "Nenhuma",
  sm: "Pequena",
  md: "Média",
  lg: "Grande",
  "2xl": "Extra grande",
};

const positionLabels: Record<(typeof floatingPositionOptions)[number], string> =
  {
    "bottom-right": "Inferior direito",
    "bottom-left": "Inferior esquerdo",
  };

function StyleSlider({
  control,
  disabled,
  label,
  name,
  unit,
  limits,
}: {
  control: UseFormReturn<ChatConfigFormValues>["control"];
  disabled: boolean;
  label: string;
  name: "chatWidth" | "chatHeight" | "chatRadius" | "messageRadius";
  unit: string;
  limits: { min: number; max: number };
}) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor={field.name}>{label}</FieldLabel>
            <span className="text-xs font-medium tabular-nums text-muted-foreground">
              {field.value} {unit}
            </span>
          </div>
          <Slider
            aria-label={label}
            aria-valuetext={`${field.value} ${unit}`}
            disabled={disabled}
            id={field.name}
            max={limits.max}
            min={limits.min}
            onBlur={field.onBlur}
            onValueChange={([value]) => {
              if (value !== undefined) field.onChange(value);
            }}
            ref={field.ref}
            step={1}
            value={[field.value]}
          />
          <p className="text-xs text-muted-foreground">
            De {limits.min} a {limits.max} {unit}.
          </p>
        </Field>
      )}
    />
  );
}

export function ChatStyleSection({
  form,
  isSaving,
  onPaletteThemeChange,
  paletteTheme,
}: {
  form: UseFormReturn<ChatConfigFormValues>;
  isSaving: boolean;
  onPaletteThemeChange: (theme: ChatTheme) => void;
  paletteTheme: ChatTheme;
}) {
  return (
    <section className="mt-6 rounded-lg border bg-card p-6">
      <div>
        <h3 className="font-medium">Estilo</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Ajuste o layout do chat, as cores dos componentes e a posição do
          botão flutuante.
        </p>
      </div>

      <div className="mt-6 grid min-w-0 gap-5 md:grid-cols-2">
        <StyleSlider
          control={form.control}
          disabled={isSaving}
          label="Largura do chat"
          limits={CHAT_STYLE_LIMITS.chatWidth}
          name="chatWidth"
          unit="px"
        />
        <StyleSlider
          control={form.control}
          disabled={isSaving}
          label="Altura do chat"
          limits={CHAT_STYLE_LIMITS.chatHeight}
          name="chatHeight"
          unit="px"
        />
        <StyleSlider
          control={form.control}
          disabled={isSaving}
          label="Raio dos cantos do chat"
          limits={CHAT_STYLE_LIMITS.chatRadius}
          name="chatRadius"
          unit="px"
        />
        <StyleSlider
          control={form.control}
          disabled={isSaving}
          label="Raio dos cantos das mensagens"
          limits={CHAT_STYLE_LIMITS.messageRadius}
          name="messageRadius"
          unit="px"
        />

        <Controller
          control={form.control}
          name="chatShadow"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>Sombra do chat</FieldLabel>
              <Select
                disabled={isSaving}
                onValueChange={field.onChange}
                value={field.value}
              >
                <SelectTrigger
                  aria-invalid={fieldState.invalid}
                  id={field.name}
                  onBlur={field.onBlur}
                  ref={field.ref}
                >
                  <SelectValue placeholder="Selecione uma sombra" />
                </SelectTrigger>
                <SelectContent>
                  {chatShadowOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {shadowLabels[option]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="floatingPosition"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                Posição do botão flutuante
              </FieldLabel>
              <Select
                disabled={isSaving}
                onValueChange={field.onChange}
                value={field.value}
              >
                <SelectTrigger
                  aria-invalid={fieldState.invalid}
                  id={field.name}
                  onBlur={field.onBlur}
                  ref={field.ref}
                >
                  <SelectValue placeholder="Selecione uma posição" />
                </SelectTrigger>
                <SelectContent>
                  {floatingPositionOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {positionLabels[option]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Esta configuração se aplica somente ao widget flutuante.
              </p>
            </Field>
          )}
        />
      </div>

      <div className="mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h4 className="text-sm font-medium">Cores dos componentes</h4>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Tema:</span>
            {(["light", "dark"] as const).map((theme) => (
              <Button
                aria-pressed={paletteTheme === theme}
                disabled={isSaving}
                key={theme}
                onClick={() => onPaletteThemeChange(theme)}
                size="sm"
                type="button"
                variant={paletteTheme === theme ? "default" : "outline"}
              >
                {theme === "light" ? "Claro" : "Escuro"}
              </Button>
            ))}
          </div>
        </div>
        <div className="grid min-w-0 gap-5 md:grid-cols-2">
          {(
            [
              ["chatBackgroundColor", "Fundo do chat"],
              ["headerFooterBackgroundColor", "Fundo do cabeçalho"],
              ["footerBackgroundColor", "Fundo do rodapé"],
              ["inputBackgroundColor", "Fundo do campo de entrada"],
              ["inputTextColor", "Texto do campo de entrada"],
              ["starterQuestionsTextColor", "Texto das sugestões"],
              ["assistantMessageTextColor", "Texto da mensagem do assistente"],
              ["userMessageTextColor", "Texto da mensagem do usuário"],
              [
                "assistantMessageBackgroundColor",
                "Fundo da mensagem do assistente",
              ],
              ["userMessageBackgroundColor", "Fundo da mensagem do usuário"],
              ["launcherBackgroundColor", "Fundo do botão flutuante"],
              ["chatBorderColor", "Cor da borda do chat"],
            ] as const
          ).map(([field, label]) => (
            <Controller
              control={form.control}
              key={field}
              name={
                `style.colors.${paletteTheme}.${field}` as PaletteColorPath
              }
              render={({ field: inputField, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={inputField.name}>{label}</FieldLabel>
                  <ColorPicker
                    alpha
                    aria-invalid={fieldState.invalid}
                    color={inputField.value}
                    disabled={isSaving}
                    inputAriaInvalid={fieldState.invalid}
                    inputAriaLabel={label}
                    inputId={inputField.name}
                    inputOnBlur={inputField.onBlur}
                    inputRef={inputField.ref}
                    onChange={inputField.onChange}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                  {field === "starterQuestionsTextColor" && (
                    <p className="text-xs text-muted-foreground">
                      As sugestões mantêm o fundo transparente.
                    </p>
                  )}
                  {field === "footerBackgroundColor" && (
                    <p className="text-xs text-muted-foreground">
                      Deixe vazio para usar a cor de fundo do cabeçalho.
                    </p>
                  )}
                  {field === "chatBorderColor" && (
                    <p className="text-xs text-muted-foreground">
                      Usada no contorno do chat, balões de mensagem, sugestões e borda do campo de entrada.
                    </p>
                  )}
                  {(field === "assistantMessageTextColor" ||
                    field === "userMessageTextColor") && (
                    <p className="text-xs text-muted-foreground">
                      Deixe vazio para escolher automaticamente uma cor de texto legível.
                    </p>
                  )}
                </Field>
              )}
            />
          ))}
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
