import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { ArrowRightIcon, BrainCircuitIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/animate-ui/components/buttons/button'
import { ButtonSpinner } from '@/components/button-spinner'
import { PasswordInput } from '@/components/password-input'
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@training-ia/ui/components/ui/field'
import { Input } from '@training-ia/ui/components/ui/input'
import { authClient } from '@/lib/auth-client'

const signUpSchema = z.object({
  name: z.string().trim().min(2, { error: 'Digite seu nome.' }),
  email: z.email({ error: 'Digite um endereço de e-mail válido.' }),
  password: z
    .string()
    .min(8, { error: 'A senha deve ter pelo menos 8 caracteres.' }),
})

type SignUpValues = z.infer<typeof signUpSchema>

export const Route = createFileRoute('/(public)/sign-up')({
  head: () => ({ meta: [{ title: 'Criar conta | Training IA' }] }),
  component: SignUpPage,
})

function SignUpPage() {
  const router = useRouter()

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
    },
  })

  const signUpMutation = useMutation({
    mutationFn: async (values: SignUpValues) => {
      const result = await authClient.signUp.email(values)

      if (result.error) {
        throw new Error(result.error.message ?? 'Não foi possível autenticar.')
      }

      return result.data
    },
    onSuccess: async () => {
      await router.invalidate({ sync: true })
      await router.navigate({ to: '/' })
    },
  })

  function onSubmit(values: SignUpValues) {
    signUpMutation.mutate(values)
  }

  return (
    <main className="grid min-h-svh place-items-center bg-muted px-4 py-10 text-foreground">
      <div className="w-full max-w-[27rem]">
        <div className="mb-7 flex items-center justify-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground shadow-sm">
            <BrainCircuitIcon className="size-5" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold">Training IA</span>
        </div>

        <section className="rounded-md border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
          <header className="mb-7">
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
              Nova conta
            </p>
            <h1 className="text-2xl font-semibold tracking-normal">
              Crie seu acesso
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Preencha seus dados para começar.
            </p>
          </header>

          <form
            method="post"
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FieldGroup className="gap-5">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Nome</FieldLabel>
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      autoComplete="name"
                      className="h-11"
                      id={field.name}
                      placeholder="Seu nome"
                      type="text"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>E-mail</FieldLabel>
                    <Input
                      {...field}
                      aria-invalid={fieldState.invalid}
                      autoComplete="email"
                      className="h-11"
                      id={field.name}
                      placeholder="voce@exemplo.com"
                      type="email"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="password"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>Senha</FieldLabel>
                    <PasswordInput
                      {...field}
                      aria-invalid={fieldState.invalid}
                      autoComplete="new-password"
                      className="h-11"
                      id={field.name}
                      placeholder="Pelo menos 8 caracteres"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              {signUpMutation.error && (
                <FieldError>{signUpMutation.error.message}</FieldError>
              )}

              <Button
                className="h-11 w-full"
                disabled={signUpMutation.isPending}
                hoverScale={1.01}
                tapScale={0.99}
                type="submit"
              >
                {signUpMutation.isPending ? (
                  <>
                    Aguarde...
                    <ButtonSpinner />
                  </>
                ) : (
                  <>
                    <ArrowRightIcon />
                    Criar conta
                  </>
                )}
              </Button>
            </FieldGroup>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Já tem uma conta?{' '}
            <Link
              className="font-semibold text-primary underline-offset-4 hover:underline"
              to="/sign-in"
            >
              Entrar
            </Link>
          </p>
        </section>
      </div>
    </main>
  )
}
