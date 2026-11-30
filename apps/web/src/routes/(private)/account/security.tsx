import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { KeyRoundIcon, SaveIcon } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { PasswordInput } from "@/components/password-input";
import { ButtonSpinner } from "@/components/button-spinner";
import { authClient } from "@/lib/auth-client";
import { Button } from "@training-ia/ui/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@training-ia/ui/components/ui/field";
import { toast } from "@training-ia/ui/components/ui/toast";

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, { error: "Digite sua senha atual." }),
    newPassword: z
      .string()
      .min(8, { error: "A senha deve ter pelo menos 8 caracteres." }),
    confirmPassword: z.string().min(1, { error: "Repita sua nova senha." }),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    error: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const Route = createFileRoute("/(private)/account/security")({
  head: () => ({ meta: [{ title: "Segurança | Training IA" }] }),
  component: SecurityPage,
});

function SecurityPage() {
  const form = useForm<ChangePasswordValues>({
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    resolver: zodResolver(changePasswordSchema),
  });
  const {
    formState: { isDirty },
  } = form;

  const changePasswordMutation = useMutation({
    mutationFn: async ({
      currentPassword,
      newPassword,
    }: ChangePasswordValues) => {
      const result = await authClient.changePassword({
        currentPassword,
        newPassword,
      });

      if (result.error) {
        throw new Error(result.error.message ?? "Não foi possível alterar a senha.");
      }
    },
    onSuccess: () => {
      form.reset();
      toast.add({ title: "Senha atualizada.", type: "success" });
    },
    onError: (error) => {
      toast.add({ title: error.message, type: "error" });
    },
  });

  function onSubmit(values: ChangePasswordValues) {
    changePasswordMutation.mutate(values);
  }

  return (
    <main className="mx-auto w-full max-w-3xl">
      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Conta
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">Segurança</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Mantenha sua conta segura atualizando sua senha regularmente.
        </p>
      </header>

      <section className="rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm">
        <div className="mb-6">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <KeyRoundIcon className="size-4 text-muted-foreground" />
            Alterar senha
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Use uma senha forte que você não utilize em outros lugares.
          </p>
        </div>

        <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup className="gap-5">
            <Controller
              control={form.control}
              name="currentPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Senha atual</FieldLabel>
                  <PasswordInput
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="current-password"
                    id={field.name}
                    placeholder="Digite sua senha atual"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="newPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Nova senha</FieldLabel>
                  <PasswordInput
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="new-password"
                    id={field.name}
                    placeholder="Pelo menos 8 caracteres"
                  />
                  <FieldDescription>
                    Sua senha deve ter pelo menos 8 caracteres.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="confirmPassword"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    Repetir nova senha
                  </FieldLabel>
                  <PasswordInput
                    {...field}
                    aria-invalid={fieldState.invalid}
                    autoComplete="new-password"
                    id={field.name}
                      placeholder="Repita sua nova senha"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="flex justify-end">
              <Button
                disabled={changePasswordMutation.isPending || !isDirty}
                type="submit"
              >
                {changePasswordMutation.isPending ? (
                  <>
                    Salvando...
                    <ButtonSpinner />
                  </>
                ) : (
                  <>
                    <SaveIcon />
                    Atualizar senha
                  </>
                )}
              </Button>
            </div>
          </FieldGroup>
        </form>
      </section>
    </main>
  );
}
